"""Re-extract the Tanahu pilot from two pinned ministry PDFs. Offline, read-only by default."""
import json
from pathlib import Path
import hashlib
import re
import sys
from pypdf import PdfReader

TARGET = Path("data/tanahu-crops.json")
DIGESTS = ["3a8c57b4204236535e86332d430d8baf87fd4e1fe0846291a961043227761880",
           "7cc265cf7617036791740a961c7362744851bfe7e66f92c14f4514f6b5ab1996"]
# Zero-based PDF indices, reviewed heading order and column counts per district.
TABLES = [
    ("1.5", (20, 23), "maize wheat"),
    ("1.6", (23, 26), "millet buckwheat barley"),
    ("2.3", (29, 32), "oilseed sugarcane potato"),
    ("2.13", (42, 50), "large-cardamom ginger garlic turmeric dry-chilli"),
    ("3.2", (49, 56), "lentil chickpea pigeon-pea black-gram"),
    ("3.2", (53, 59), "horse-gram soybean"),
    ("6.2", (82, 92), "mandarin sweet-orange lime lemon"),
    ("6.4", (93, 107), "mango banana guava papaya jackfruit"),
]


def extract(path, i):
    digest = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if digest != DIGESTS[i]:
        raise ValueError("Unreviewed report digest")
    doc = PdfReader(path)
    rows = []

    def tokens(page, marker):
        s = " ".join(doc.pages[page].extract_text().upper().split())
        if s.count(marker) != 1:
            raise ValueError((page, marker))
        return s.split(marker)[1].split()

    for table, pages, labels in TABLES:
        page = pages[i]
        cells = tokens(page, " TANAHU ")
        for crop in labels.split():
            count = 4 if table.startswith("6.") or crop == "large-cardamom" else 3
            rows.append([crop, table, page + 1, cells[:count]])
            cells = cells[count:]
    if i:
        rows.append(["rice", "1.4", 22, tokens(21, " TANAHU ")[6:9]])
    for crop, page in [("cauliflower", (122, 136)), ("tomato", (122, 136)), ("onion", (123, 137))]:
        heading = ("MANANG MUSTANG GORKHA LAMJUNG TANAHUN", "GORKHA LAMJUNG TANAHUN KASKI")[i]
        text = " ".join(tokens(page[i], heading))
        start = (11 if crop == "onion" else 12, 6)[i]  # Mustang onion has two dash tokens
        cells = text.split(" " + crop.upper() + " ")[1].split()
        rows.append([crop, "7.3", page[i]+1, cells[start:start+3]])
    for crop, table, page, fields in rows:
        if len(fields) not in (3, 4) or any(not re.fullmatch(r"[0-9,]+(?:\.[0-9]+)?", v) for v in fields):
            raise ValueError((crop, table, page, fields))
    return {"sha256": digest, "rows": rows}


if __name__ == "__main__":
    releases = [extract(sys.argv[i+1], i) for i in range(2)]
    if "--extract" in sys.argv:
        print(json.dumps(releases))
    elif releases != json.loads(TARGET.read_text()):
        raise SystemExit("Extraction mismatch")
    else:
        print("Verified two report digests and", sum(len(x["rows"]) for x in releases), "raw rows")
