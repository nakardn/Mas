"""Extract retained Tax Authority payroll locality tables with PDFium."""

import json
import re
from collections import defaultdict
from pathlib import Path

import pypdfium2


ROOT = Path(__file__).resolve().parents[1]
LEGAL = ROOT / "dist/legal"
BOOKLET = (
    "https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/"
    "he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet"
)
ANNUAL_2023 = (
    "https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/"
    "he/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2023.pdf"
)
CAPTURES = {
    2024: ("research/study-credit/payroll-2024.pdf", 19, 38, 482),
    2025: ("research/legal-resolution-pension-wage/payroll2025.pdf", 18, 37, 485),
}
ROW = re.compile(r"^([\d,]+)\s+(\d+)%\s+([^\r\n]+)", re.MULTILINE)
ROW_2023 = re.compile(r"^([\d,]+) +(\d+)% +(.+?) +(\d+)\s*$", re.MULTILINE)
TRANSITION_2023 = re.compile(r"^([\d,]+) +(\d+)% +([\d,]+) +(\d+)% +(.+?) +(\d+)\s*$", re.MULTILINE)


def name_key(name):
    return "".join(sorted(re.findall(r"[א-ת]", name)))


def build_2023(names, aliases):
    document = pypdfium2.PdfDocument(ROOT / "research/legal-resolution-historical/payroll2023-limits.pdf")
    annual = pypdfium2.PdfDocument(ROOT / "research/legal-resolution-historical/payroll2023-annual.pdf")
    rows = []
    source = "payroll2023"

    def append(page, code, source_name, rate, ceiling, *, transition=None):
        candidates = names[name_key(source_name)]
        if len(candidates) == 1:
            name = next(iter(candidates))
        elif code in {"431", "1346"}:
            name = {"431": "דלייה", "1346": "תראבין א-צאנע (יישוב)"}[code]
        else:
            name = " ".join(source_name.strip("*").split()[::-1])
        row = dict(id=f"payroll2023-{code}", code=code, name=name, sourceName=source_name,
                   rate=int(rate), ceiling=int(ceiling.replace(",", "")), source=source, page=page)
        if name in aliases:
            row["aliases"] = aliases[name]
        if transition:
            row["transition"] = transition
        if "*" in source_name:
            row["sourceNote"] = True
        rows.append(row)

    for page in range(16, 32):
        content = document[page - 1].get_textpage().get_text_bounded()
        for ceiling, rate, name, code in ROW_2023.findall(content):
            append(page, code, name, rate, ceiling)
        if page == 30:
            if not re.search(r'1346\s+צאנע-א תרבין\s+\*\)יישוב\)\s+206,400 12%', content):
                raise ValueError("Check the wrapped code 1346 row")
            append(page, "1346", "צאנע-א תרבין *)יישוב)", "12", "206,400")

    for later_ceiling, later_rate, early_ceiling, early_rate, name, code in TRANSITION_2023.findall(
        document[31].get_textpage().get_text_bounded()
    ):
        append(32, code, name, early_rate, early_ceiling, transition={
            "laterRate": int(later_rate), "laterCeiling": int(later_ceiling.replace(",", "")),
        })

    if len(rows) != 481 or len({row["code"] for row in rows}) != 481:
        raise ValueError("Unexpected 2023 inventory")
    by_code = {}
    for page in range(16, 32):
        content = annual[page - 1].get_textpage().get_text_bounded()
        matches = ROW_2023.findall(content)
        if page == 30:
            wrapped = re.search(r"1346\s+(צאנע-א תרבין)\s+(\*\)יישוב\))\s+(206,400) (12)%", content)
            if not wrapped:
                raise ValueError("Check annual booklet code 1346")
            matches.append((wrapped[3], wrapped[4], f"{wrapped[1]} {wrapped[2]}", "1346"))
        for ceiling, rate, name, code in matches:
            if code in by_code:
                raise ValueError(f"Duplicate 2023 annual locality code {code}")
            by_code[code] = (int(rate), int(ceiling.replace(",", "")), "*" in name, name_key(name), page)

    chapter_h = [row for row in rows if "transition" not in row]
    if set(by_code) != {row["code"] for row in chapter_h}:
        raise ValueError("2023 annual and monthly Chapter H inventories differ")
    for row in chapter_h:
        rate, ceiling, source_note, name, page = by_code[row["code"]]
        if (rate, ceiling, source_note, name) != (
            row["rate"], row["ceiling"], row.get("sourceNote", False), name_key(row["sourceName"])
        ):
            raise ValueError(f"Review 2023 source differences for {row['code']}")
        row["annualPage"] = page

    annual_transition = {
        code: (int(early_rate), int(early_ceiling.replace(",", "")), int(later_rate),
               int(later_ceiling.replace(",", "")), name_key(name))
        for later_ceiling, later_rate, early_ceiling, early_rate, name, code in TRANSITION_2023.findall(
            annual[31].get_textpage().get_text_bounded()
        )
    }
    monthly_transition = {
        row["code"]: (row["rate"], row["ceiling"], row["transition"]["laterRate"],
                      row["transition"]["laterCeiling"], name_key(row["sourceName"]))
        for row in rows if "transition" in row
    }
    if len(annual_transition) != 13 or annual_transition != monthly_transition:
        raise ValueError("Review 2023 Chapter I source differences")
    for row in rows:
        if "transition" in row:
            row["annualPage"] = 32

    data = dict(year=2023, scope="Chapter H figures compared by code with the annual booklet. Chapter I uses the May 2023 extension.",
                sourceRowCount=481, distinctNames=len({row["name"] for row in rows}),
                sources={source: dict(title="Tax Authority · 2023 monthly payroll booklet",
                                      url=f"{BOOKLET}-2023.pdf", hosting="official", pages="16–32"),
                         "annual2023": dict(title="Tax Authority · 2023 annual payroll booklet",
                                            url=ANNUAL_2023, hosting="official", pages="16–32")},
                excluded=[], rows=rows)
    (LEGAL / "localities-2023.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    current = json.loads((LEGAL / "localities-2026.json").read_text(encoding="utf-8"))
    names = defaultdict(set)
    aliases = {}
    for row in current["rows"]:
        names[name_key(row["name"])].add(row["name"])
        if row.get("aliases"):
            aliases[row["name"]] = row["aliases"]

    build_2023(names, aliases)
    for year, (path, first, last, expected) in CAPTURES.items():
        source = f"payroll{year}"
        rows = []
        document = pypdfium2.PdfDocument(ROOT / path)
        for page in range(first, last + 1):
            content = document[page - 1].get_textpage().get_text_bounded()
            for ceiling, rate, source_name in ROW.findall(content):
                source_name = source_name.strip()
                if source_name in {"דבירה", "שני", "קורניתצ"}:
                    name = {"קורניתצ": "קורנית"}.get(source_name, source_name)
                else:
                    candidates = names[name_key(source_name)]
                    reversed_words = " ".join(source_name.split()[::-1])
                    if reversed_words in candidates:
                        name = reversed_words
                    elif len(candidates) == 1:
                        name = next(iter(candidates))
                    else:
                        raise ValueError(f"Resolve the published name {source_name!r} on page {page}")
                row = dict(
                    id=f"{source}-{len(rows) + 1:03d}",
                    name=name,
                    sourceName=source_name,
                    rate=int(rate),
                    ceiling=int(ceiling.replace(",", "")),
                    source=source,
                    page=page,
                )
                if name in aliases:
                    row["aliases"] = aliases[name]
                rows.append(row)
        distinct = len({row["name"] for row in rows})
        if len(rows) != expected or distinct != expected:
            raise ValueError(f"Unexpected {year} inventory: {len(rows)} rows, {distinct} names")
        data = dict(
            year=year,
            scope="Chapter H rows from the captured payroll booklet. Later corrections and special instructions require separate review.",
            sourceRowCount=expected,
            distinctNames=distinct,
            sources={source: dict(title=f"Tax Authority · {year} payroll booklet", url=f"{BOOKLET}-{year}.pdf", hosting="official", pages=f"{first}–{last}")},
            excluded=[],
            rows=rows,
        )
        (LEGAL / f"localities-{year}.json").write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        print(f"{year}: {distinct} published localities")


if __name__ == "__main__":
    main()
