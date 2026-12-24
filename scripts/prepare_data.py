import csv
import io
import json
import sys
import urllib.request
from datetime import date
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
OUT_PATH = BASE_DIR / "data" / "dataset.json"

OWID_URLS = [
    "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv",
    "https://nyc3.digitaloceanspaces.com/owid-public/data/energy/owid-energy-data.csv",
    "https://catalog.ourworldindata.org/energy/owid_energy/owid_energy.csv",
]

ENTITIES = [
    {"csv_name": "World", "id": "World", "label": "Dunia (World)", "isAggregate": True},
    {"csv_name": "China", "id": "China", "label": "Tiongkok", "isAggregate": False},
    {"csv_name": "United States", "id": "United States", "label": "Amerika Serikat", "isAggregate": False},
    {"csv_name": "India", "id": "India", "label": "India", "isAggregate": False},
    {"csv_name": "Russia", "id": "Russia", "label": "Rusia", "isAggregate": False},
    {"csv_name": "Japan", "id": "Japan", "label": "Jepang", "isAggregate": False},
    {"csv_name": "Brazil", "id": "Brazil", "label": "Brasil", "isAggregate": False},
    {"csv_name": "Canada", "id": "Canada", "label": "Kanada", "isAggregate": False},
    {"csv_name": "Germany", "id": "Germany", "label": "Jerman", "isAggregate": False},
    {"csv_name": "South Korea", "id": "South Korea", "label": "Korea Selatan", "isAggregate": False},
    {"csv_name": "Indonesia", "id": "Indonesia", "label": "Indonesia", "isAggregate": False},
]


def download_csv() -> tuple[str, str]:
    last_error = None
    for url in OWID_URLS:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=45) as resp:
                raw = resp.read().decode("utf-8")
                if "country,year" in raw[:400]:
                    return raw, url
        except Exception as exc:
            last_error = exc
    raise RuntimeError(f"Failed to download OWID CSV from all mirrors: {last_error}")


def parse_float(row: dict, *candidates: str) -> float | None:
    for col in candidates:
        val = row.get(col)
        if val is not None and val.strip() != "":
            try:
                return round(float(val), 2)
            except ValueError:
                continue
    return None


def sum_present(*values: float | None) -> float | None:
    present = [v for v in values if v is not None]
    if not present:
        return None
    return round(sum(present), 2)


def main() -> None:
    raw_csv, used_url = download_csv()
    reader = csv.DictReader(io.StringIO(raw_csv))
    entity_lookup = {e["csv_name"]: e["id"] for e in ENTITIES}

    raw_records = []
    years_by_entity: dict[str, set[int]] = {e["id"]: set() for e in ENTITIES}

    for row in reader:
        csv_country = row.get("country", "")
        if csv_country not in entity_lookup:
            continue
        year_str = row.get("year", "").strip()
        if not year_str.isdigit():
            continue
        year = int(year_str)
        if year < 2000:
            continue

        total = parse_float(row, "electricity_generation")
        renewables = parse_float(row, "renewables_electricity")
        fossil = parse_float(row, "fossil_electricity")
        if total is None and renewables is None and fossil is None:
            continue

        nuclear = parse_float(row, "nuclear_electricity")
        coal = parse_float(row, "coal_electricity")
        gas = parse_float(row, "gas_electricity")
        oil = parse_float(row, "oil_electricity")
        hydro = parse_float(row, "hydro_electricity")
        wind = parse_float(row, "wind_electricity")
        solar = parse_float(row, "solar_electricity")
        other_renew = parse_float(row, "other_renewable_electricity")
        if other_renew is None:
            bio = parse_float(row, "biofuel_electricity", "bioenergy_electricity_twh")
            other_exc = parse_float(row, "other_renewable_exc_biofuel_electricity")
            other_renew = sum_present(bio, other_exc)

        entity_id = entity_lookup[csv_country]
        years_by_entity[entity_id].add(year)

        raw_records.append(
            {
                "entity": entity_id,
                "period": year,
                "total": total,
                "renewables": renewables,
                "fossil": fossil,
                "nuclear": nuclear,
                "coal": coal,
                "gas": gas,
                "hydro": hydro,
                "wind": wind,
                "solar": solar,
                "oil": oil,
                "other_renewables": other_renew,
            }
        )

    all_years = sorted({r["period"] for r in raw_records})
    # Pick the latest year where all tracked entities have electricity generation records.
    complete_years = [
        y
        for y in all_years
        if all(y in years_by_entity[e["id"]] for e in ENTITIES)
    ]
    if not complete_years:
        raise RuntimeError("No complete year found across all selected entities.")

    max_year = complete_years[-1]
    min_year = max(2000, complete_years[0])
    periods = [y for y in all_years if min_year <= y <= max_year]
    records = [r for r in raw_records if min_year <= r["period"] <= max_year]
    records.sort(key=lambda r: (r["entity"], r["period"]))

    compare_entities = [e["id"] for e in ENTITIES if not e["isAggregate"]]

    dataset = {
        "schemaVersion": "1.0",
        "meta": {
            "title": "Transisi Listrik Global: Produksi dan Bauran Energi",
            "subtitle": f"Perbandingan pembangkitan listrik energi terbarukan, fosil, dan nuklir ({min_year}-{max_year})",
            "sourceName": "Our World in Data (Ember & Energy Institute)",
            "sourceUrl": "https://github.com/owid/energy-data",
            "dataFileUrl": used_url,
            "extractedDate": date.today().isoformat(),
            "unit": "TWh",
            "unitNote": "1 TWh (Terawatt-hour) = 1 miliar kWh",
            "entityLabel": "Wilayah / Negara",
            "periodLabel": "Tahun",
            "defaultEntity": "World",
            "defaultPeriod": max_year,
            "totalKey": "total",
            "primaryShareKey": "renewables",
            "primaryShareLabel": "Pangsa Energi Terbarukan",
            "dominantLabel": "Sumber Pembangkit Dominan",
        },
        "charts": {
            "line": {
                "titleTemplate": "Bagaimana tren produksi listrik terbarukan dibanding fosil di {entity} ({startPeriod}-{endPeriod})?",
                "description": "Perbandingan keluaran tahunan pembangkitan listrik menurut kelompok sumber energi utama.",
                "xAxisLabel": "Tahun",
                "yAxisLabel": "Produksi Listrik (TWh)",
                "series": [
                    {"key": "renewables", "label": "Energi Terbarukan", "colorToken": "core-1"},
                    {"key": "fossil", "label": "Bahan Bakar Fosil", "colorToken": "core-2"},
                    {"key": "nuclear", "label": "Nuklir", "colorToken": "accent"},
                ],
            },
            "bar": {
                "titleTemplate": "Bagaimana perbandingan produksi listrik terbarukan dan fosil di 10 negara utama pada {period}?",
                "description": "Urutan negara berdasarkan total pembangkitan listrik pada tahun terpilih.",
                "xAxisLabel": "Produksi Listrik (TWh)",
                "yAxisLabel": "Negara",
                "compareEntities": compare_entities,
                "series": [
                    {"key": "renewables", "label": "Energi Terbarukan", "colorToken": "core-1"},
                    {"key": "fossil", "label": "Bahan Bakar Fosil", "colorToken": "core-2"},
                ],
            },
            "pie": {
                "titleTemplate": "Bagaimana komposisi bauran sumber pembangkit listrik di {entity} pada {period}?",
                "description": "Proporsi setiap sumber pembangkit terhadap total produksi listrik tahun terpilih.",
                "slices": [
                    {"key": "coal", "label": "Batu Bara", "colorToken": "cat-1"},
                    {"key": "gas", "label": "Gas Alam", "colorToken": "cat-2"},
                    {"key": "hydro", "label": "Tenaga Air (Hidro)", "colorToken": "cat-3"},
                    {"key": "nuclear", "label": "Nuklir", "colorToken": "cat-4"},
                    {"key": "wind", "label": "Tenaga Angin", "colorToken": "cat-5"},
                    {"key": "solar", "label": "Tenaga Surya", "colorToken": "cat-6"},
                    {"key": "oil", "label": "Minyak", "colorToken": "cat-7"},
                    {"key": "other_renewables", "label": "Bioenergi & Panas Bumi", "colorToken": "cat-8"},
                ],
            },
        },
        "entities": [
            {"id": e["id"], "label": e["label"], "isAggregate": e["isAggregate"]}
            for e in ENTITIES
        ],
        "periods": periods,
        "records": records,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(dataset, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_PATH} ({len(records)} records, years {min_year}-{max_year}, source: {used_url})")


if __name__ == "__main__":
    try:
        main()
    except Exception as err:
        print(f"Error: {err}", file=sys.stderr)
        sys.exit(1)
