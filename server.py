import json
import mimetypes
import os
import sqlite3
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def load_env_file(path):
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip("'\"")
        if key and key not in os.environ:
            os.environ[key] = value


def read_secret(name):
    secret_file = os.environ.get(f"{name}_FILE")
    if secret_file:
        try:
            return Path(secret_file).expanduser().read_text(encoding="utf-8").strip()
        except OSError:
            return ""
    return os.environ.get(name, "")


ROOT = Path(__file__).resolve().parent
load_env_file(ROOT / ".env")

HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "4188"))
MINIMAX_API_KEY = read_secret("MINIMAX_API_KEY")
MINIMAX_MODEL = os.environ.get("MINIMAX_MODEL", "MiniMax-M2.7")
MINIMAX_TIMEOUT = int(os.environ.get("MINIMAX_TIMEOUT", "90"))
MINIMAX_URL = "https://api.minimaxi.com/anthropic/v1/messages"
MAP_USE_MCP = os.environ.get("MAP_USE_MCP", "").lower() in {"1", "true", "yes", "on"}
MCP_BRIDGE_URL = os.environ.get("MCP_BRIDGE_URL", "http://127.0.0.1:4190").rstrip("/")
MCP_PROVIDER = os.environ.get("MCP_PROVIDER", "custom")
MCP_TIMEOUT = int(os.environ.get("MCP_TIMEOUT", "15"))
LOCAL_ADS_DB = Path(os.environ.get("LOCAL_ADS_DB", ROOT / "data" / "ads-local.db"))
LOCAL_DATA_FIRST = os.environ.get("LOCAL_DATA_FIRST", "1").lower() in {"1", "true", "yes", "on"}

CAMPAIGNS = [
    {
        "id": "sp-exact-core",
        "name": "SP - Exact - Core Terms",
        "type": "Sponsored Products",
        "objective": "Profit scale",
        "spend": 4920,
        "sales": 36716,
        "acos": 0.134,
        "tacos": 0.061,
        "cvr": 0.158,
        "inventoryDays": 24,
        "buyBox": 0.96,
        "opportunity": "Scale",
        "risk": "low",
    },
    {
        "id": "sp-auto-discovery",
        "name": "SP - Auto - Discovery",
        "type": "Sponsored Products",
        "objective": "Search-term harvest",
        "spend": 3140,
        "sales": 9874,
        "acos": 0.318,
        "tacos": 0.122,
        "cvr": 0.052,
        "inventoryDays": 19,
        "buyBox": 0.91,
        "opportunity": "Negate",
        "risk": "high",
    },
    {
        "id": "sd-competitor-asin",
        "name": "SD - Competitor ASIN",
        "type": "Sponsored Display",
        "objective": "Conquesting",
        "spend": 2430,
        "sales": 10995,
        "acos": 0.221,
        "tacos": 0.104,
        "cvr": 0.087,
        "inventoryDays": 13,
        "buyBox": 0.89,
        "opportunity": "Tune bid",
        "risk": "medium",
    },
]

SEARCH_TERMS = [
    {"term": "portable blender", "campaignId": "sp-exact-core", "clicks": 182, "orders": 29, "spend": 426, "sales": 3460, "acos": 0.123},
    {"term": "smoothie blender", "campaignId": "sp-exact-core", "clicks": 121, "orders": 17, "spend": 312, "sales": 1840, "acos": 0.17},
    {"term": "mini blender", "campaignId": "sp-auto-discovery", "clicks": 96, "orders": 11, "spend": 238, "sales": 1020, "acos": 0.233},
    {"term": "usb blender", "campaignId": "sp-auto-discovery", "clicks": 74, "orders": 3, "spend": 191, "sales": 210, "acos": 0.91},
    {"term": "manual juicer", "campaignId": "sp-auto-discovery", "clicks": 45, "orders": 0, "spend": 88, "sales": 0, "acos": None},
    {"term": "bottle replacement", "campaignId": "sd-competitor-asin", "clicks": 34, "orders": 0, "spend": 71, "sales": 0, "acos": None},
]

PROFILES = [
    {
        "id": "mock-profile-us",
        "profileId": "mock-profile-us",
        "name": "US Brand Alpha",
        "countryCode": "US",
        "marketplaceId": "ATVPDKIKX0DER",
        "currencyCode": "USD",
        "timezone": "America/Los_Angeles",
    }
]

PLAYBOOKS = [
    "Pacvue-style commerce guardrails: inventory, Buy Box, margin, and retail signals.",
    "Perpetua-style goal objects: target ACOS, budget, objective, and lifecycle state.",
    "Teikametrics-style bidding loop: hourly signal windows with cooldown and profit guardrails.",
    "Intentwise-style diagnostics: what changed, why, and which action caused it.",
    "Scale Insights-style rule stack: composable rules, simulation, approval, rollback.",
]

OPERATION_LOGS = [
    {"time": "09:12", "actor": "System", "event": "Imported search terms", "result": "Ready"},
    {"time": "09:18", "actor": "Agent", "event": "Detected discovery waste", "result": "Needs approval"},
]


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0]

        if path == "/api/status":
            self.send_json(
                {
                    "modelProvider": "MiniMax",
                    "model": MINIMAX_MODEL,
                    "minimaxEnabled": bool(MINIMAX_API_KEY),
                    "mode": "model" if MINIMAX_API_KEY else "local-agent",
                    "runtime": "python",
                    "mcp": {
                        "enabled": MAP_USE_MCP,
                        "provider": MCP_PROVIDER,
                        "bridgeUrl": MCP_BRIDGE_URL,
                    },
                    "localData": get_local_data_status(),
                    "localDataFirst": LOCAL_DATA_FIRST,
                    "contracts": [
                        "GET /api/profiles",
                        "GET /api/campaigns",
                        "GET /api/search-terms",
                        "POST /api/chat",
                        "POST /api/actions/preview",
                        "POST /api/actions/execute",
                    ],
                }
            )
            return

        if path == "/api/profiles":
            self.send_json(get_profiles_snapshot())
            return

        if path == "/api/campaigns":
            self.send_json(get_campaigns_snapshot())
            return

        if path == "/api/search-terms":
            self.send_json(get_search_terms_snapshot())
            return

        if path == "/api/playbooks":
            self.send_json({"playbooks": PLAYBOOKS})
            return

        if path == "/api/operation-logs":
            self.send_json({"logs": OPERATION_LOGS})
            return

        self.serve_static(path)

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        body = self.read_json()

        if path == "/api/chat":
            self.handle_chat(body)
            return

        if path == "/api/actions/preview":
            action = body.get("action") or {}
            self.send_json(
                {
                    "previewId": f"preview-{int(datetime.now().timestamp())}",
                    "status": "preview-ready",
                    "requiresApproval": True,
                    "action": action,
                    "diff": build_action_diff(action),
                }
            )
            return

        if path == "/api/actions/execute":
            action = body.get("action") or {}
            log = {
                "time": datetime.now().strftime("%H:%M"),
                "actor": "Operator",
                "event": f"Executed preview: {action.get('title', 'Untitled action')}",
                "result": "Executed",
            }
            OPERATION_LOGS.insert(0, log)
            self.send_json({"status": "executed", "operationLog": log, "previewOnly": False})
            return

        self.send_json({"error": "Not found"}, status=404)

    def handle_chat(self, body):
        prompt = str(body.get("prompt", "")).strip()
        context = body.get("context", {})
        campaign_snapshot = get_campaigns_snapshot()
        search_term_snapshot = get_search_terms_snapshot()
        profile_snapshot = get_profiles_snapshot()

        if not prompt:
            self.send_json({"error": "Missing prompt"}, status=400)
            return

        if not MINIMAX_API_KEY:
            self.send_json(build_fallback_response(prompt, context))
            return

        payload = {
            "model": MINIMAX_MODEL,
            "max_tokens": 1600,
            "system": (
                "You are Ads Copilot inside an Amazon advertising platform. "
                "Answer in Simplified Chinese. Use account metrics, campaign snapshots, "
                "search terms, industrial playbooks, and operation logs. Never claim that "
                "you already changed the ad account; account-changing ideas must be approval previews."
            ),
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": f"User request: {prompt}\n\nAdvertising context:\n{json.dumps({**context, 'serverProfiles': profile_snapshot, 'serverCampaigns': campaign_snapshot, 'serverSearchTerms': search_term_snapshot}, ensure_ascii=False, indent=2)}",
                        }
                    ],
                }
            ],
        }

        try:
            req = Request(
                MINIMAX_URL,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json", "X-Api-Key": MINIMAX_API_KEY},
                method="POST",
            )
            with urlopen(req, timeout=MINIMAX_TIMEOUT) as response:
                data = json.loads(response.read().decode("utf-8"))
            self.send_json(normalize_model_response(data, prompt))
        except HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")
            self.send_json({"error": "MiniMax request failed", "detail": detail}, status=502)
        except URLError as error:
            self.send_json({"error": "MiniMax request failed", "detail": str(error.reason)}, status=502)
        except Exception as error:
            self.send_json({"error": "Agent proxy failed", "detail": str(error)}, status=502)

    def serve_static(self, path):
        if path == "/":
            path = "/index.html"

        file_path = (ROOT / path.lstrip("/")).resolve()
        if not str(file_path).startswith(str(ROOT)) or not file_path.exists() or file_path.is_dir():
            self.send_text(404, "Not found")
            return

        content_type = mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
        if content_type.startswith("text/") or file_path.suffix in [".js", ".css", ".html", ".json", ".md"]:
            content_type += "; charset=utf-8"

        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.end_headers()
        self.wfile.write(file_path.read_bytes())

    def read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def send_json(self, value, status=200):
        data = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def send_text(self, status, value):
        data = value.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format, *args):
        return


def normalize_model_response(data, prompt):
    parts = data.get("content", [])
    answer = "\n".join(part.get("text", "") for part in parts if part.get("type") == "text").strip()
    return {
        "answer": answer or "模型返回了空内容，已保留本地审批工作流。",
        "actions": infer_actions(prompt),
        "rawUsage": data.get("usage"),
        "source": "minimax",
    }


def get_profiles_snapshot():
    local_status = get_local_data_status()
    if LOCAL_DATA_FIRST and local_status["campaignCount"] > 0:
        return local_profiles_snapshot(local_status)

    data = fetch_mcp_bridge("profiles")
    if data and isinstance(data.get("profiles"), list) and data["profiles"]:
        return {
            "profiles": data["profiles"],
            "source": "mcp",
            "provider": data.get("provider", MCP_PROVIDER),
        }
    if local_status["campaignCount"] > 0:
        return local_profiles_snapshot(local_status)
    return {
        "profiles": PROFILES,
        "source": "mock",
        "provider": MCP_PROVIDER,
        "mcpEnabled": MAP_USE_MCP,
    }


def get_campaigns_snapshot():
    local_campaigns = read_local_campaigns()
    if LOCAL_DATA_FIRST and local_campaigns:
        return {
            "campaigns": local_campaigns,
            "source": "sqlite",
            "database": str(LOCAL_ADS_DB),
            "mcpEnabled": MAP_USE_MCP,
        }

    data = fetch_mcp_bridge("campaigns")
    if data and isinstance(data.get("campaigns"), list) and data["campaigns"]:
        return {
            "campaigns": data["campaigns"],
            "source": "mcp",
            "provider": data.get("provider", MCP_PROVIDER),
        }
    if local_campaigns:
        return {
            "campaigns": local_campaigns,
            "source": "sqlite",
            "database": str(LOCAL_ADS_DB),
            "mcpEnabled": MAP_USE_MCP,
        }
    return {
        "campaigns": CAMPAIGNS,
        "source": "mock",
        "provider": MCP_PROVIDER,
        "mcpEnabled": MAP_USE_MCP,
    }


def get_search_terms_snapshot():
    data = fetch_mcp_bridge("search-terms")
    if data and isinstance(data.get("searchTerms"), list) and data["searchTerms"]:
        return {
            "searchTerms": data["searchTerms"],
            "source": "mcp",
            "provider": data.get("provider", MCP_PROVIDER),
        }
    return {
        "searchTerms": SEARCH_TERMS,
        "source": "mock",
        "provider": MCP_PROVIDER,
        "mcpEnabled": MAP_USE_MCP,
    }


def local_profiles_snapshot(local_status):
    return {
        "profiles": [
            {
                "id": "local-test-data",
                "profileId": "local-test-data",
                "name": "Local Test Data",
                "countryCode": "LOCAL",
                "marketplaceId": "local-files",
                "currencyCode": "USD",
                "timezone": "Asia/Shanghai",
            }
        ],
        "source": "sqlite",
        "database": str(LOCAL_ADS_DB),
        "campaignCount": local_status["campaignCount"],
    }


def get_local_data_status():
    status = {
        "enabled": LOCAL_ADS_DB.exists(),
        "database": str(LOCAL_ADS_DB),
        "campaignCount": 0,
        "lastImportAt": None,
    }
    if not LOCAL_ADS_DB.exists():
        return status
    try:
        with sqlite3.connect(LOCAL_ADS_DB) as conn:
            status["campaignCount"] = conn.execute("SELECT COUNT(*) FROM local_campaigns").fetchone()[0]
            row = conn.execute("SELECT imported_at FROM local_imports ORDER BY id DESC LIMIT 1").fetchone()
            status["lastImportAt"] = row[0] if row else None
    except sqlite3.Error as error:
        status["error"] = str(error)
    return status


def read_local_campaigns():
    if not LOCAL_ADS_DB.exists():
        return []
    try:
        with sqlite3.connect(LOCAL_ADS_DB) as conn:
            conn.row_factory = sqlite3.Row
            rows = conn.execute(
                """
                SELECT id, name, type, objective, status, spend, sales, impressions,
                       clicks, orders, daily_budget, acos, roas, ctr, cpc, cvr, risk,
                       opportunity, next_action, create_date, sync_time, source_file,
                       row_count, imported_at
                FROM local_campaigns
                ORDER BY
                    CASE risk WHEN 'high' THEN 0 WHEN 'medium' THEN 1 WHEN 'low' THEN 2 ELSE 3 END,
                    spend DESC
                """
            ).fetchall()
    except sqlite3.Error:
        return []

    campaigns = []
    for row in rows:
        campaign = {
            "id": row["id"],
            "name": row["name"],
            "type": row["type"],
            "objective": row["objective"],
            "status": row["status"],
            "spend": row["spend"],
            "sales": row["sales"],
            "impressions": row["impressions"],
            "clicks": row["clicks"],
            "orders": row["orders"],
            "dailyBudget": row["daily_budget"],
            "acos": row["acos"],
            "roas": row["roas"],
            "ctr": row["ctr"],
            "cpc": row["cpc"],
            "cvr": row["cvr"],
            "risk": row["risk"],
            "opportunity": row["opportunity"],
            "nextAction": row["next_action"],
            "createDate": row["create_date"],
            "syncTime": row["sync_time"],
            "sourceFile": row["source_file"],
            "rowCount": row["row_count"],
            "importedAt": row["imported_at"],
        }
        campaigns.append(campaign)
    return campaigns


def fetch_mcp_bridge(resource):
    if not MAP_USE_MCP:
        return None
    url = f"{MCP_BRIDGE_URL}/{resource.lstrip('/')}"
    try:
        req = Request(url, headers={"Accept": "application/json"}, method="GET")
        with urlopen(req, timeout=MCP_TIMEOUT) as response:
            return json.loads(response.read().decode("utf-8"))
    except Exception:
        return None


def build_fallback_response(prompt, context):
    selected = context.get("selectedCampaign") or CAMPAIGNS[0]
    metrics = context.get("metrics") or {}
    intent = detect_intent(prompt)
    if intent == "metric_suggestion":
        return {"error": "Model call failed.", "source": "local-agent-unavailable"}
    answer = [
        "本地 Agent 已完成诊断，当前没有依赖外部模型也可以运行。",
        "",
        f"当前对象：{selected.get('name', 'US Brand Alpha')}",
        f"核心指标：ACOS {percent(selected.get('acos'))}，CVR {percent(selected.get('cvr'))}，库存 {selected.get('inventoryDays', 'n/a')} 天，Buy Box {percent(selected.get('buyBox'))}。",
        "",
        "推荐执行链路：",
        "1. 先生成 preview，不直接改 Amazon Ads 账户。",
        "2. 高点击 0 订单词进入否词预览；高 ACOS 但有订单词先降价观察。",
        "3. 低 ACOS 且库存安全的 exact/video 活动可以承接预算。",
        "4. 所有动作必须进入 approval queue，并写入 operation log。",
    ]

    if intent == "budget":
        answer.extend(["", "预算建议：Discovery 下调 20%，释放预算转入 Core Exact 和 SBV Launch，并加 11:00-18:00 分时规则。"])
    elif intent == "negative":
        answer.extend(["", "否词建议：manual juicer、bottle replacement 进入 negative exact/phrase 预览；usb blender 先降价 25%。"])
    elif intent == "report":
        spend = metrics.get("spend", 21905)
        sales = metrics.get("adSales", 128430)
        answer.extend(["", f"报告摘要：广告销售 ${sales:,.0f}，花费 ${spend:,.0f}，主要增长来自 exact/video，主要浪费来自 discovery search terms。"])
    response = {"answer": "\n".join(answer), "actions": infer_actions(prompt), "source": "local-agent"}
    return response


def infer_actions(prompt):
    intent = detect_intent(prompt)
    if intent == "negative":
        return [
            {
                "title": "Preview negative keyword changes",
                "body": "Add manual juicer and bottle replacement to a reviewable negative list before writing to Amazon Ads.",
                "payload": {"type": "NEGATIVE_KEYWORD_PREVIEW", "previewOnly": True},
            }
        ]
    if intent == "budget":
        return [
            {
                "title": "Preview budget reallocation",
                "body": "Move budget from inefficient discovery into exact and video winners with inventory guardrails.",
                "payload": {"type": "BUDGET_REALLOCATION_PREVIEW", "previewOnly": True},
            }
        ]
    if intent == "keyword":
        return [
            {
                "title": "Preview keyword bid changes",
                "body": "Scale portable blender and smoothie blender, reduce usb blender, and keep all changes in preview.",
                "payload": {"type": "KEYWORD_OPTIMIZATION_PREVIEW", "previewOnly": True},
            }
        ]
    return [
        {
            "title": "Create account diagnosis",
            "body": "Summarize ACOS, search-term waste, pacing, inventory risk, and approval-ready actions.",
            "payload": {"type": "DIAGNOSIS_REPORT_CREATE", "previewOnly": True},
        }
    ]


def build_action_diff(action):
    action_type = (action.get("payload") or {}).get("type", "PREVIEW")
    return {
        "before": "No account mutation has been executed.",
        "after": f"{action_type} would be staged for approval.",
        "safety": "previewOnly=true; execute endpoint requires explicit approval.",
    }


def detect_intent(prompt):
    lower = prompt.lower()
    if "metricsuggestion" in lower or "custom dashboard metric" in lower or "add metric" in lower or "指标" in prompt:
        return "metric_suggestion"
    if any(word in lower for word in ["negative", "waste", "search term"]) or any(word in prompt for word in ["否词", "浪费", "搜索词"]):
        return "negative"
    if any(word in lower for word in ["budget", "pacing", "dayparting"]) or any(word in prompt for word in ["预算", "分时"]):
        return "budget"
    if any(word in lower for word in ["keyword", "which term"]) or "关键词" in prompt:
        return "keyword"
    if "report" in lower or "报告" in prompt:
        return "report"
    return "diagnosis"


def percent(value):
    if value is None:
        return "n/a"
    return f"{value * 100:.1f}%"


if __name__ == "__main__":
    print(f"Ads Copilot running at http://{HOST}:{PORT}")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
