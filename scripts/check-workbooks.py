"""Inspect public Customs workbooks in memory. Never evaluate formulas or publish cell data."""
from hashlib import sha256
from io import BytesIO
import json
from pathlib import PurePosixPath
import sys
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


def inspect_workbook(raw):
    with ZipFile(BytesIO(raw)) as archive:
        entries = archive.infolist()
        require(0 < len(entries) <= 1000 and sum(x.file_size for x in entries) <= 256 * MIB)
        names = set(archive.namelist())
        require(len(names) == len(entries))
        for entry in entries:
            path = PurePosixPath(entry.filename)
            require(not path.is_absolute() and ".." not in path.parts and not entry.flag_bits & 1)
            require(entry.file_size <= 100 * MIB and entry.file_size <= max(entry.compress_size, 1) * 250)
            require(not entry.filename.lower().endswith((".bin", ".exe", ".dll")))
        require({"[Content_Types].xml", "xl/workbook.xml"} <= names)
        require(archive.getinfo("xl/workbook.xml").file_size <= MIB)
        xml = archive.read("xl/workbook.xml")
        require(b"<!" not in xml and b"\x00" not in xml)
        root = ET.fromstring(xml)
        sheets = root.findall("./{*}sheets/{*}sheet")
        require(0 < len(sheets) <= 200)
        return {"bytes": len(raw), "sha256": sha256(raw).hexdigest(), "sheetCount": len(sheets),
                "sheets": [s.get("name", "")[:40] for s in sheets[:16]]}


def inspect_url(link):
    u = urlsplit(link)
    require(u.scheme == "https" and u.netloc == "giwmscdnone.gov.np")
    require(not u.query and not u.fragment and u.path.startswith("/media/files/") and u.path.lower().endswith(".xlsx"))
    req = Request(link, headers={"User-Agent": "NepalImports/2.0 (+https://github.com/siuee/nepalImports)"})
    with build_opener(NoRedirect).open(req, timeout=25) as response:
        require(response.status == 200 and response.headers.get_content_type() in {XLSX, "application/octet-stream"})
        raw = response.read(24 * MIB + 1)
        require(len(raw) <= 24 * MIB and raw.startswith(b"PK"))
        return inspect_workbook(raw)


if __name__ == "__main__":
    print(json.dumps(inspect_url(sys.argv[1]),ensure_ascii=True))
