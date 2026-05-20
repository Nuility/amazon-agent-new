import json
import mimetypes
import os
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "4188"))
MINIMAX_API_KEY = os.environ.get("MINIMAX_API_KEY", "")
MINIMAX_MODEL = os.environ.get("MINIMAX_MODEL", "MiniMax-M2.7")
MINIMAX_TIMEOUT = int(os.environ.get("MINIMAX_TIMEOUT", "90"))
MINIMAX_URL = "https://api.minimaxi.com/anthropic/v1/messages"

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
                    "contracts": [
                        "GET /api/campaigns",
                        "GET /api/search-terms",
                        "POST /api/chat",
                        "POST /api/actions/preview",
                        "POST /api/actions/execute",
                    ],
                }
            )
            return

        if path == "/api/campaigns":
            self.send_json({"campaigns": CAMPAIGNS})
            return

        if path == "/api/search-terms":
            self.send_json({"searchTerms": SEARCH_TERMS})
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
                            "text": f"User request: {prompt}\n\nAdvertising context:\n{json.dumps({**context, 'serverCampaigns': CAMPAIGNS, 'serverSearchTerms': SEARCH_TERMS}, ensure_ascii=False, indent=2)}",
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


def build_fallback_response(prompt, context):
    selected = context.get("selectedCampaign") or CAMPAIGNS[0]
    metrics = context.get("metrics") or {}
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

    intent = detect_intent(prompt)
    if intent == "budget":
        answer.extend(["", "预算建议：Discovery 下调 20%，释放预算转入 Core Exact 和 SBV Launch，并加 11:00-18:00 分时规则。"])
    elif intent == "negative":
        answer.extend(["", "否词建议：manual juicer、bottle replacement 进入 negative exact/phrase 预览；usb blender 先降价 25%。"])
    elif intent == "report":
        spend = metrics.get("spend", 21905)
        sales = metrics.get("adSales", 128430)
        answer.extend(["", f"报告摘要：广告销售 ${sales:,.0f}，花费 ${spend:,.0f}，主要增长来自 exact/video，主要浪费来自 discovery search terms。"])

    return {"answer": "\n".join(answer), "actions": infer_actions(prompt), "source": "local-agent"}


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
