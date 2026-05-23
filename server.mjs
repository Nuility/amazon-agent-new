import http from "node:http";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnvFile(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT || 4188);
const HOST = process.env.HOST || "127.0.0.1";
const MINIMAX_API_KEY = readSecret("MINIMAX_API_KEY");
const MINIMAX_MODEL = process.env.MINIMAX_MODEL || "MiniMax-M2.7";
const MINIMAX_URL = "https://api.minimaxi.com/anthropic/v1/messages";

function loadEnvFile(filePath) {
  try {
    const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const [key, ...valueParts] = line.split("=");
      const value = valueParts.join("=").trim().replace(/^['"]|['"]$/g, "");
      if (key.trim() && process.env[key.trim()] === undefined) {
        process.env[key.trim()] = value;
      }
    }
  } catch {
    // Missing .env is fine; production should normally use real environment secrets.
  }
}

function readSecret(name) {
  const filePath = process.env[`${name}_FILE`];
  if (filePath) {
    try {
      return readFileSync(filePath, "utf8").trim();
    } catch {
      return "";
    }
  }
  return process.env[name] || "";
}

const campaigns = [
  { id: "sp-exact-core", name: "SP - Exact - Core Terms", type: "Sponsored Products", objective: "Profit scale", spend: 4920, sales: 36716, acos: 0.134, cvr: 0.158, inventoryDays: 24, buyBox: 0.96, risk: "low" },
  { id: "sp-auto-discovery", name: "SP - Auto - Discovery", type: "Sponsored Products", objective: "Search-term harvest", spend: 3140, sales: 9874, acos: 0.318, cvr: 0.052, inventoryDays: 19, buyBox: 0.91, risk: "high" },
  { id: "sd-competitor-asin", name: "SD - Competitor ASIN", type: "Sponsored Display", objective: "Conquesting", spend: 2430, sales: 10995, acos: 0.221, cvr: 0.087, inventoryDays: 13, buyBox: 0.89, risk: "medium" },
];

const searchTerms = [
  { term: "portable blender", campaignId: "sp-exact-core", clicks: 182, orders: 29, spend: 426, sales: 3460, acos: 0.123 },
  { term: "smoothie blender", campaignId: "sp-exact-core", clicks: 121, orders: 17, spend: 312, sales: 1840, acos: 0.17 },
  { term: "mini blender", campaignId: "sp-auto-discovery", clicks: 96, orders: 11, spend: 238, sales: 1020, acos: 0.233 },
  { term: "usb blender", campaignId: "sp-auto-discovery", clicks: 74, orders: 3, spend: 191, sales: 210, acos: 0.91 },
  { term: "manual juicer", campaignId: "sp-auto-discovery", clicks: 45, orders: 0, spend: 88, sales: 0, acos: null },
  { term: "bottle replacement", campaignId: "sd-competitor-asin", clicks: 34, orders: 0, spend: 71, sales: 0, acos: null },
];

const operationLogs = [
  { time: "09:12", actor: "System", event: "Imported search terms", result: "Ready" },
  { time: "09:18", actor: "Agent", event: "Detected discovery waste", result: "Needs approval" },
];

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || HOST}`);

  if (req.method === "GET" && url.pathname === "/api/status") {
    sendJson(res, 200, {
      modelProvider: "MiniMax",
      model: MINIMAX_MODEL,
      minimaxEnabled: Boolean(MINIMAX_API_KEY),
      mode: MINIMAX_API_KEY ? "model" : "local-agent",
      runtime: "node",
      contracts: [
        "GET /api/campaigns",
        "GET /api/search-terms",
        "POST /api/chat",
        "POST /api/actions/preview",
        "POST /api/actions/execute",
      ],
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/campaigns") {
    sendJson(res, 200, { campaigns });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/search-terms") {
    sendJson(res, 200, { searchTerms });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/operation-logs") {
    sendJson(res, 200, { logs: operationLogs });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/chat") {
    await handleChat(req, res);
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/actions/preview") {
    const body = await readRequestJson(req);
    const action = body.action || {};
    sendJson(res, 200, {
      previewId: `preview-${Date.now()}`,
      status: "preview-ready",
      requiresApproval: true,
      action,
      diff: {
        before: "No account mutation has been executed.",
        after: `${action.payload?.type || "PREVIEW"} would be staged for approval.`,
        safety: "previewOnly=true; execute endpoint requires explicit approval.",
      },
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/actions/execute") {
    const body = await readRequestJson(req);
    const action = body.action || {};
    const log = {
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      actor: "Operator",
      event: `Executed preview: ${action.title || "Untitled action"}`,
      result: "Executed",
    };
    operationLogs.unshift(log);
    sendJson(res, 200, { status: "executed", operationLog: log, previewOnly: false });
    return;
  }

  if (req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  await serveStatic(url.pathname, res);
});

server.listen(PORT, HOST, () => {
  console.log(`Ads Copilot running at http://${HOST}:${PORT}`);
});

async function handleChat(req, res) {
  try {
    const body = await readRequestJson(req);
    const prompt = String(body.prompt || "").trim();
    const context = body.context || {};

    if (!prompt) {
      sendJson(res, 400, { error: "Missing prompt" });
      return;
    }

    if (!MINIMAX_API_KEY) {
      sendJson(res, 200, buildFallbackResponse(prompt, context));
      return;
    }

    const response = await fetch(MINIMAX_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": MINIMAX_API_KEY,
      },
      body: JSON.stringify({
        model: MINIMAX_MODEL,
        max_tokens: 1600,
        system: [
          "You are Ads Copilot inside an Amazon advertising platform.",
          "Answer in Simplified Chinese.",
          "Use metrics, campaign snapshots, search terms, playbooks, and operation logs.",
          "Never claim that you already changed the ad account; account-changing ideas must be approval previews.",
        ].join("\n"),
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `User request: ${prompt}\n\nAdvertising context:\n${JSON.stringify({ ...context, campaigns, searchTerms }, null, 2)}`,
              },
            ],
          },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      sendJson(res, 502, {
        error: "MiniMax request failed",
        detail: data?.error?.message || data?.message || response.statusText,
      });
      return;
    }

    sendJson(res, 200, normalizeModelResponse(data, prompt));
  } catch (error) {
    sendJson(res, 502, { error: "Agent proxy failed", detail: error.message });
  }
}

function normalizeModelResponse(data, prompt) {
  const textParts = Array.isArray(data.content)
    ? data.content.filter((part) => part.type === "text").map((part) => part.text)
    : [];
  return {
    answer: textParts.join("\n").trim() || "模型返回了空内容，已保留本地审批工作流。",
    actions: inferActions(prompt),
    rawUsage: data.usage || null,
    source: "minimax",
  };
}

function buildFallbackResponse(prompt, context) {
  const selected = context.selectedCampaign || campaigns[0];
  const intent = detectIntent(prompt);
  if (intent === "metric_suggestion") {
    return { error: "Model call failed.", source: "local-agent-unavailable" };
  }
  const lines = [
    "本地 Agent 已完成诊断，当前没有依赖外部模型也可以运行。",
    "",
    `当前对象：${selected.name || "US Brand Alpha"}`,
    `核心指标：ACOS ${percent(selected.acos)}，CVR ${percent(selected.cvr)}，库存 ${selected.inventoryDays || "n/a"} 天，Buy Box ${percent(selected.buyBox)}。`,
    "",
    "推荐执行链路：",
    "1. 先生成 preview，不直接改 Amazon Ads 账户。",
    "2. 高点击 0 订单词进入否词预览；高 ACOS 但有订单词先降价观察。",
    "3. 低 ACOS 且库存安全的 exact/video 活动可以承接预算。",
    "4. 所有动作必须进入 approval queue，并写入 operation log。",
  ];

  if (intent === "budget") {
    lines.push("", "预算建议：Discovery 下调 20%，释放预算转入 Core Exact 和 SBV Launch，并加 11:00-18:00 分时规则。");
  }
  if (intent === "negative") {
    lines.push("", "否词建议：manual juicer、bottle replacement 进入 negative exact/phrase 预览；usb blender 先降价 25%。");
  }
  return {
    answer: lines.join("\n"),
    actions: inferActions(prompt),
    source: "local-agent",
  };
}

function inferActions(prompt) {
  const intent = detectIntent(prompt);
  if (intent === "negative") {
    return [{ title: "Preview negative keyword changes", body: "Add manual juicer and bottle replacement to a reviewable negative list before writing to Amazon Ads.", payload: { type: "NEGATIVE_KEYWORD_PREVIEW", previewOnly: true } }];
  }
  if (intent === "budget") {
    return [{ title: "Preview budget reallocation", body: "Move budget from inefficient discovery into exact and video winners with inventory guardrails.", payload: { type: "BUDGET_REALLOCATION_PREVIEW", previewOnly: true } }];
  }
  return [{ title: "Create account diagnosis", body: "Summarize ACOS, search-term waste, pacing, inventory risk, and approval-ready actions.", payload: { type: "DIAGNOSIS_REPORT_CREATE", previewOnly: true } }];
}

function detectIntent(prompt) {
  const lower = prompt.toLowerCase();
  if (lower.includes("metricsuggestion") || lower.includes("custom dashboard metric") || lower.includes("add metric") || prompt.includes("指标")) return "metric_suggestion";
  if (lower.includes("negative") || lower.includes("waste") || prompt.includes("否词") || prompt.includes("浪费")) return "negative";
  if (lower.includes("budget") || lower.includes("pacing") || lower.includes("dayparting") || prompt.includes("预算")) return "budget";
  return "diagnosis";
}

function percent(value) {
  return value == null ? "n/a" : `${(value * 100).toFixed(1)}%`;
}

async function serveStatic(pathname, res) {
  try {
    const cleanPath = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.join(__dirname, cleanPath.replace(/^\/+/, ""));
    const relative = path.relative(__dirname, filePath);

    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      sendText(res, 403, "Forbidden");
      return;
    }

    const data = await readFile(filePath);
    res.writeHead(200, { "Content-Type": mime[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  } catch {
    sendText(res, 404, "Not found");
  }
}

function readRequestJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}

function sendText(res, status, value) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(value);
}
