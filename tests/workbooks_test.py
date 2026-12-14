"""Synthetic ZIP/XML fixtures for read-only Customs inspection."""
from io import BytesIO
from pathlib import Path
from runpy import run_path
from unittest import TestCase, main
from zipfile import ZipFile

inspect = run_path(str(Path(__file__).parents[1] / "scripts/check-workbooks.py"))["inspect_workbook"]


def fixture(extra=None):
    result = BytesIO()
    with ZipFile(result, "w") as archive:
        archive.writestr("[Content_Types].xml", "<Types/>")
        archive.writestr("xl/workbook.xml", """<workbook xmlns="urn:fixture"
          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
          <sheets><sheet name="5_Imports_By_Commodity" r:id="rId1"/></sheets></workbook>""")
        archive.writestr("xl/_rels/workbook.xml.rels",
                         '<Relationships><Relationship Id="rId1" Target="worksheets/sheet3.xml"/></Relationships>')
        archive.writestr("xl/sharedStrings.xml", '<sst xmlns="urn:fixture"><si><t>07031000</t></si></sst>')
        archive.writestr("xl/worksheets/sheet3.xml", """<worksheet xmlns="urn:fixture"><sheetData>
          <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1"><f>1+1</f><v>2</v></c></row>
          </sheetData></worksheet>""")
        if extra:
            archive.writestr(extra, "ignored")
    return result.getvalue()


class WorkbookTests(TestCase):
    def test_inspect(self):
        table = inspect(fixture())["inspection"]["5_Imports_By_Commodity"]
        self.assertEqual(table["sample"], [{"A1": "07031000", "B1": "[formula]"}])

    def test_unsafe_entries(self):
        for path in ["../other", "/file", "xl/vbaProject.bin"]:
            with self.assertRaises(ValueError):
                inspect(fixture(path))


if __name__ == "__main__":
    main()
