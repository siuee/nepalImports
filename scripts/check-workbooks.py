"""Inspect public Customs workbooks in memory. Never evaluate formulas or publish unvalidated facts."""
from hashlib import sha256
from io import BytesIO
import json
from pathlib import PurePosixPath
import sys
import re
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request
from xml.etree import ElementTree as ET
from zipfile import ZipFile

MIB = 1024 * 1024
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def require(ok):
    if not ok:
        raise ValueError("unrecognized workbook")


def checked_xml(archive, name):
    xml = archive.read(name)
    require(b"<!" not in xml and b"\x00" not in xml)
    return xml


def preview(archive, sheets, pilot=False):
    """Only selected trade sheets. Return bounded audit fields, never full tables."""
    rels = ET.fromstring(checked_xml(archive, "xl/_rels/workbook.xml.rels"))
    refs = {r.get("Id"): r.get("Target") for r in rels if not r.get("TargetMode")}
    shared = []
    if "xl/sharedStrings.xml" in archive.namelist():
        xml = checked_xml(archive, "xl/sharedStrings.xml")
        require(len(xml) <= 16*MIB)
        for _, el in ET.iterparse(BytesIO(xml)):
            if el.tag.endswith("}si"):
                shared.append("".join(el.itertext())[:160])
                el.clear()
    reports = {}
    for sheet in sheets:
        name = sheet.get("name", "")
        if not re.match(r"^[45]_Imports_By_Commodity(_Partner)?$", name, re.I) and not (pilot and "export" in name.lower() and "commod" in name.lower()):
            continue
        key = sheet.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
        target = refs[key].removeprefix("/xl/")
        require(re.fullmatch(r"worksheets/sheet\d+\.xml", target))
        xml = checked_xml(archive, "xl/" + target)
        header, sample, last = [], [], []
        rows = 0
        for _, el in ET.iterparse(BytesIO(xml)):
            if not el.tag.endswith("}row"):
                continue
            rows += 1
            require(rows < 200000)
            cells = {}
            for cell in el.findall("{*}c"):
                pos = cell.get("r", "")
                require(re.fullmatch(r"[A-Z]{1,3}\d{1,7}", pos))
                value = cell.findtext("{*}v", "")
                if cell.get("t") == "s":
                    require(value.isdigit() and int(value) < len(shared))
                    value = shared[int(value)]
                if cell.find("{*}f") is not None:
                    value = "[formula]"
                if value and len(cells) < 9:
                    cells[pos] = re.sub(r"[\x00-\x1f]", " ", value[:100])
            if cells:
                if rows <= 5:
                    header.append(cells)
                selected = any(re.fullmatch(r"07011000|07019000|07020000|07031000|07032000|100590\d\d|100199\d\d|091011\d\d|090831\d\d|090832\d\d", x) for x in cells.values())
                if (pilot and selected and len(sample) < 150) or (not pilot and "07031000" in cells.values() and len(sample) < 6):
                    sample.append(cells)
                last = cells
            el.clear()
        reports[name] = dict(rows=rows, header=header, sample=sample, last=last)
    return reports


def inspect_workbook(raw, pilot=False):
    with ZipFile(BytesIO(raw)) as archive:
        entries = archive.infolist()
        require(0 < len(entries) <= 1000 and sum(x.file_size for x in entries) <= 256 * MIB)
        names = set(archive.namelist())
        require(len(names) == len(entries))
        for entry in entries:
            path = PurePosixPath(entry.filename)
            require(not path.is_absolute() and ".." not in path.parts and not entry.flag_bits & 1)
            require(entry.file_size <= 100 * MIB and entry.file_size <= max(entry.compress_size, 1) * 250)
            require(not entry.filename.lower().endswith(("vbaproject.bin", ".exe", ".dll")))
        require({"[Content_Types].xml", "xl/workbook.xml"} <= names)
        require(archive.getinfo("xl/workbook.xml").file_size <= MIB)
        xml = archive.read("xl/workbook.xml")
        require(b"<!" not in xml and b"\x00" not in xml)
        root = ET.fromstring(xml)
        sheets = root.findall("./{*}sheets/{*}sheet")
        require(0 < len(sheets) <= 200)
        return {"inspection": preview(archive,sheets,pilot), "bytes": len(raw), "sha256": sha256(raw).hexdigest(), "sheetCount": len(sheets),
                "sheets": [s.get("name", "")[:40] for s in sheets[:16]]}


def inspect_url(link, pilot=False):
    u = urlsplit(link)
    require(u.scheme == "https" and u.netloc == "giwmscdnone.gov.np")
    require(not u.query and not u.fragment and u.path.startswith("/media/files/") and u.path.lower().endswith(".xlsx"))
    req = Request(link, headers={"User-Agent": "NepalImports/2.0 (+https://github.com/siuee/nepalImports)"})
    with build_opener(NoRedirect).open(req, timeout=25) as response:
        require(response.status == 200 and response.headers.get_content_type() in {XLSX, "application/octet-stream"})
        raw = response.read(24 * MIB + 1)
        require(len(raw) <= 24 * MIB and raw.startswith(b"PK"))
        return inspect_workbook(raw, pilot)


if __name__ == "__main__":
    try:
        print(json.dumps(inspect_url(sys.argv[1], "--pilot" in sys.argv),ensure_ascii=True))
    except (URLError, HTTPError) as error:
        print(json.dumps({"error": "http", "status": getattr(error, "code", None)}))
    except Exception as error:
        print(json.dumps({"error": type(error).__name__, "line": error.__traceback__.tb_next.tb_lineno if error.__traceback__.tb_next else None}))
