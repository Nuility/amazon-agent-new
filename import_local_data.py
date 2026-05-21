import csv
import json
import os
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parent
DEFAULT_DB_PATH = ROOT / "data" / "ads-local.db"


def main():
    source_arg = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("LOCAL_ADS_SOURCE_DIR")
    if not source_arg:
        raise SystemExit('Usage: python import_local_data.py "D:\\path\\to\\test-data" [db-path]')

    source_dir = Path(source_arg)
    db_path = Path(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_DB_PATH

    if not source_dir.exists():
        raise SystemExit(f"Source directory not found: {source_dir}")

    csv_files = sorted(source_dir.glob("Campaign Analyze*.csv"))
    if not csv_files:
        raise SystemExit(f"No Campaign Analyze CSV found in: {source_dir}")

    db_path.parent.mkdir(parents=True, exist_ok=True)
    rows = []
    for csv_path in csv_files:
        rows.extend(read_campaign_analyze(csv_path))

    campaigns = aggregate_campaigns(rows)
    write_database(db_path, source_dir, rows, campaigns)

    print(f"Imported {len(rows)} campaign analyze rows.")
    print(f"Aggregated {len(campaigns)} campaigns.")
    print(f"SQLite database: {db_path}")


def read_campaign_analyze(csv_path):
    for encoding in ("utf-8-sig", "utf-8", "gb18030"):
        try:
            with csv_path.open("r", encoding=encoding, newline="") as handle:
                return [
                    {**row, "_sourceFile": str(csv_path), "_sourceEncoding": encoding}
                    for row in csv.DictReader(handle)
                ]
        except UnicodeDecodeError:
            continue
    raise UnicodeDecodeError("csv", b"", 0, 1, f"Unable to decode {csv_path}")


def aggregate_campaigns(rows):
    grouped = {}
    for row in rows:
        campaign_name = clean(row.get("Campaign Name")) or clean(row.get("Name")) or "Unknown Campaign"
        item = grouped.setdefault(
            campaign_name,
            {
                "id": slugify(campaign_name),
                "name": campaign_name,
                "type": "Sponsored Products",
                "objective": infer_objective(campaign_name, row),
                "status": clean(row.get("Status")) or "unknown",
                "spend": 0.0,
                "sales": 0.0,
                "impressions": 0,
                "clicks": 0,
                "orders": 0,
                "dailyBudget": parse_number(row.get("Daily Budget")),
                "createDate": clean(row.get("Create Date")),
                "syncTime": clean(row.get("Sync Time")),
                "sourceFile": row.get("_sourceFile", ""),
                "rowCount": 0,
                "rawRows": [],
            },
        )

        item["spend"] += parse_number(row.get("Spend"))
        item["sales"] += parse_number(row.get("Sales 7d") or row.get("Sales 1d"))
        item["impressions"] += int(parse_number(row.get("Impression")))
        item["clicks"] += int(parse_number(row.get("Click")))
        item["orders"] += int(parse_number(row.get("Order 7d") or row.get("Order 1d")))
        item["dailyBudget"] = max(item["dailyBudget"], parse_number(row.get("Daily Budget")))
        item["syncTime"] = clean(row.get("Sync Time")) or item["syncTime"]
        item["rowCount"] += 1
        item["rawRows"].append(row)

    campaigns = []
    for item in grouped.values():
        spend = item["spend"]
        sales = item["sales"]
        clicks = item["clicks"]
        orders = item["orders"]
        item["acos"] = round(spend / sales, 4) if sales > 0 else None
        item["roas"] = round(sales / spend, 4) if spend > 0 else None
        item["ctr"] = round(clicks / item["impressions"], 4) if item["impressions"] > 0 else 0
        item["cpc"] = round(spend / clicks, 4) if clicks > 0 else 0
        item["cvr"] = round(orders / clicks, 4) if clicks > 0 else 0
        item["risk"] = infer_risk(item)
        item["opportunity"] = infer_opportunity(item)
        item["nextAction"] = infer_next_action(item)
        campaigns.append(item)

    return sorted(campaigns, key=lambda value: (risk_rank(value["risk"]), -value["spend"]))


def write_database(db_path, source_dir, rows, campaigns):
    imported_at = datetime.now(timezone.utc).isoformat()
    with sqlite3.connect(db_path) as conn:
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA foreign_keys=ON")
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS local_imports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_dir TEXT NOT NULL,
                imported_at TEXT NOT NULL,
                campaign_rows INTEGER NOT NULL,
                campaign_count INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS local_campaigns (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                type TEXT NOT NULL,
                objective TEXT,
                status TEXT,
                spend REAL NOT NULL,
                sales REAL NOT NULL,
                impressions INTEGER NOT NULL,
                clicks INTEGER NOT NULL,
                orders INTEGER NOT NULL,
                daily_budget REAL,
                acos REAL,
                roas REAL,
                ctr REAL,
                cpc REAL,
                cvr REAL,
                risk TEXT,
                opportunity TEXT,
                next_action TEXT,
                create_date TEXT,
                sync_time TEXT,
                source_file TEXT,
                row_count INTEGER NOT NULL,
                raw_json TEXT NOT NULL,
                imported_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS local_campaign_rows (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                campaign_id TEXT NOT NULL,
                row_json TEXT NOT NULL,
                imported_at TEXT NOT NULL,
                FOREIGN KEY (campaign_id) REFERENCES local_campaigns(id)
            );
            """
        )
        conn.execute("DELETE FROM local_campaign_rows")
        conn.execute("DELETE FROM local_campaigns")
        for campaign in campaigns:
            conn.execute(
                """
                INSERT INTO local_campaigns (
                    id, name, type, objective, status, spend, sales, impressions, clicks,
                    orders, daily_budget, acos, roas, ctr, cpc, cvr, risk, opportunity,
                    next_action, create_date, sync_time, source_file, row_count, raw_json,
                    imported_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    campaign["id"],
                    campaign["name"],
                    campaign["type"],
                    campaign["objective"],
                    campaign["status"],
                    campaign["spend"],
                    campaign["sales"],
                    campaign["impressions"],
                    campaign["clicks"],
                    campaign["orders"],
                    campaign["dailyBudget"],
                    campaign["acos"],
                    campaign["roas"],
                    campaign["ctr"],
                    campaign["cpc"],
                    campaign["cvr"],
                    campaign["risk"],
                    campaign["opportunity"],
                    campaign["nextAction"],
                    campaign["createDate"],
                    campaign["syncTime"],
                    campaign["sourceFile"],
                    campaign["rowCount"],
                    json.dumps(campaign["rawRows"], ensure_ascii=False),
                    imported_at,
                ),
            )
            for raw_row in campaign["rawRows"]:
                conn.execute(
                    "INSERT INTO local_campaign_rows (campaign_id, row_json, imported_at) VALUES (?, ?, ?)",
                    (campaign["id"], json.dumps(raw_row, ensure_ascii=False), imported_at),
                )
        conn.execute(
            "INSERT INTO local_imports (source_dir, imported_at, campaign_rows, campaign_count) VALUES (?, ?, ?, ?)",
            (str(source_dir), imported_at, len(rows), len(campaigns)),
        )


def infer_objective(campaign_name, row):
    text = f"{campaign_name} {row.get('Name', '')}".lower()
    if "auto" in text:
        return "Search-term discovery"
    if "exact" in text:
        return "Exact keyword scale"
    if "phrase" in text or "broad" in text:
        return "Keyword expansion"
    if "category" in text:
        return "Category targeting"
    return "Campaign optimization"


def infer_risk(item):
    if item["spend"] > 0 and item["sales"] <= 0:
        return "high"
    if item["acos"] is not None and item["acos"] >= 0.8:
        return "high"
    if item["acos"] is not None and item["acos"] >= 0.45:
        return "medium"
    if item["clicks"] > 30 and item["orders"] == 0:
        return "high"
    return "low"


def infer_opportunity(item):
    if item["risk"] == "high" and item["orders"] == 0:
        return "Cut waste"
    if item["risk"] == "high":
        return "Reduce bid"
    if item["acos"] is not None and item["acos"] <= 0.3 and item["orders"] > 0:
        return "Scale"
    if item["clicks"] > 0 and item["orders"] == 0:
        return "Observe"
    return "Hold"


def infer_next_action(item):
    if item["opportunity"] == "Cut waste":
        return "Create a preview to pause or negate high-spend zero-order targets."
    if item["opportunity"] == "Reduce bid":
        return "Create a bid reduction preview with ACOS and order guardrails."
    if item["opportunity"] == "Scale":
        return "Create a controlled budget or bid increase preview."
    if item["opportunity"] == "Observe":
        return "Keep collecting clicks until the decision threshold is reached."
    return "Keep enabled and monitor next sync."


def parse_number(value):
    if value is None:
        return 0.0
    text = str(value).strip().replace(",", "").replace("$", "")
    if not text:
        return 0.0
    if text.endswith("%"):
        text = text[:-1]
        try:
            return float(text) / 100
        except ValueError:
            return 0.0
    if "/" in text:
        text = text.split("/", 1)[0]
    try:
        return float(text)
    except ValueError:
        return 0.0


def clean(value):
    return str(value).strip() if value is not None else ""


def slugify(value):
    chars = []
    for char in value.lower():
        if char.isalnum():
            chars.append(char)
        elif chars and chars[-1] != "-":
            chars.append("-")
    slug = "".join(chars).strip("-")
    return slug[:96] or "campaign"


def risk_rank(value):
    return {"high": 0, "medium": 1, "low": 2}.get(value, 3)


if __name__ == "__main__":
    main()
