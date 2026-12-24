import argparse
import csv
import json
from datetime import date
from pathlib import Path

COLOR_TOKENS_SERIES = ["core-1", "core-2", "accent"]
COLOR_TOKENS_PIE = ["cat-1", "cat-2", "cat-3", "cat-4", "cat-5", "cat-6", "cat-7", "cat-8"]


def parse_number(raw: str | None) -> float | None:
    if raw is None:
        return None
    cleaned = raw.strip().replace(",", "")
    if cleaned == "":
        return None
    try:
        return round(float(cleaned), 2)
    except ValueError:
        return None


def parse_period(raw: str) -> int | str:
    text = raw.strip()
    return int(text) if text.isdigit() else text


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Convert a tabular CSV file into the dashboard dataset.json schema."
    )
    parser.add_argument("csv_file", help="Path to source CSV file")
    parser.add_argument("--entity-col", required=True, help="Column name for category/entity")
    parser.add_argument("--period-col", required=True, help="Column name for time period")
    parser.add_argument("--line-cols", required=True, help="Comma-separated numeric columns for Line Chart (1-3)")
    parser.add_argument("--bar-cols", required=True, help="Comma-separated numeric columns for Bar Chart (1-2)")
    parser.add_argument("--pie-cols", required=True, help="Comma-separated numeric columns for Pie Chart (2-8)")
    parser.add_argument("--total-col", default="", help="Optional total column; defaults to sum of pie columns")
    parser.add_argument("--title", required=True, help="Dashboard main title")
    parser.add_argument("--subtitle", default="", help="Dashboard subtitle")
    parser.add_argument("--source-name", default="Dataset Kustom", help="Dataset source attribution")
    parser.add_argument("--source-url", default="", help="Source URL")
    parser.add_argument("--unit", required=True, help="Measurement unit (e.g. TWh, Juta, Rp)")
    parser.add_argument("--entity-label", default="Kategori", help="Display label for entity selector")
    parser.add_argument("--period-label", default="Periode", help="Display label for period selector")
    parser.add_argument("--out", default="data/dataset.json", help="Output JSON file path")
    args = parser.parse_args()

    line_cols = [c.strip() for c in args.line_cols.split(",") if c.strip()][:3]
    bar_cols = [c.strip() for c in args.bar_cols.split(",") if c.strip()][:2]
    pie_cols = [c.strip() for c in args.pie_cols.split(",") if c.strip()][:8]
    all_num_cols = list(dict.fromkeys(line_cols + bar_cols + pie_cols + ([args.total_col] if args.total_col else [])))

    entities_seen: dict[str, str] = {}
    periods_seen: list[int | str] = []
    period_set = set()
    records = []

    with Path(args.csv_file).open("r", encoding="utf-8-sig", newline="") as fh:
        reader = csv.DictReader(fh)
        for row in reader:
            entity = (row.get(args.entity_col) or "").strip()
            period_raw = (row.get(args.period_col) or "").strip()
            if not entity or not period_raw:
                continue
            period = parse_period(period_raw)
            entities_seen.setdefault(entity, entity)
            if period not in period_set:
                period_set.add(period)
                periods_seen.append(period)

            rec: dict[str, object] = {"entity": entity, "period": period}
            for col in all_num_cols:
                rec[col] = parse_number(row.get(col))

            if args.total_col and rec.get(args.total_col) is not None:
                rec["total"] = rec[args.total_col]
            else:
                pie_vals = [rec[c] for c in pie_cols if isinstance(rec.get(c), (int, float))]
                rec["total"] = round(sum(pie_vals), 2) if pie_vals else None

            records.append(rec)

    if not records:
        raise SystemExit("No valid rows found in CSV for the specified columns.")

    if all(isinstance(p, int) for p in periods_seen):
        periods_seen.sort()
    else:
        periods_seen.sort(key=str)

    entity_ids = list(entities_seen.keys())
    compare_entities = entity_ids[:10]

    dataset = {
        "schemaVersion": "1.0",
        "meta": {
            "title": args.title,
            "subtitle": args.subtitle or f"Ringkasan data {args.title} ({periods_seen[0]}-{periods_seen[-1]})",
            "sourceName": args.source_name,
            "sourceUrl": args.source_url,
            "extractedDate": date.today().isoformat(),
            "unit": args.unit,
            "unitNote": f"Satuan nilai: {args.unit}",
            "entityLabel": args.entity_label,
            "periodLabel": args.period_label,
            "defaultEntity": entity_ids[0],
            "defaultPeriod": periods_seen[-1],
            "totalKey": "total",
            "primaryShareKey": line_cols[0],
            "primaryShareLabel": f"Pangsa {line_cols[0]}",
            "dominantLabel": "Komponen Dominan",
        },
        "charts": {
            "line": {
                "titleTemplate": f"Bagaimana tren nilai pada {{entity}} ({{startPeriod}}-{{endPeriod}})?",
                "description": f"Perubahan nilai antar {args.period_label.lower()} dalam satuan {args.unit}.",
                "xAxisLabel": args.period_label,
                "yAxisLabel": f"Nilai ({args.unit})",
                "series": [
                    {"key": col, "label": col, "colorToken": COLOR_TOKENS_SERIES[i % len(COLOR_TOKENS_SERIES)]}
                    for i, col in enumerate(line_cols)
                ],
            },
            "bar": {
                "titleTemplate": f"Bagaimana perbandingan antar {args.entity_label.lower()} pada {{period}}?",
                "description": f"Perbandingan kategori pada {args.period_label.lower()} terpilih.",
                "xAxisLabel": f"Nilai ({args.unit})",
                "yAxisLabel": args.entity_label,
                "compareEntities": compare_entities,
                "series": [
                    {"key": col, "label": col, "colorToken": COLOR_TOKENS_SERIES[i % len(COLOR_TOKENS_SERIES)]}
                    for i, col in enumerate(bar_cols)
                ],
            },
            "pie": {
                "titleTemplate": "Bagaimana komposisi nilai pada {entity} di {period}?",
                "description": "Proporsi komponen terhadap total nilai periode terpilih.",
                "slices": [
                    {"key": col, "label": col, "colorToken": COLOR_TOKENS_PIE[i % len(COLOR_TOKENS_PIE)]}
                    for i, col in enumerate(pie_cols)
                ],
            },
        },
        "entities": [{"id": eid, "label": eid, "isAggregate": False} for eid in entity_ids],
        "periods": periods_seen,
        "records": records,
    }

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(dataset, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Converted {len(records)} rows into {out_path}")


if __name__ == "__main__":
    main()
