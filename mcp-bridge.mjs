import http from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnvFile(path.join(__dirname, ".env"));

const HOST = process.env.MCP_BRIDGE_HOST || process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.MCP_BRIDGE_PORT || "4190");
const PROVIDER = (process.env.MCP_PROVIDER || "custom").toLowerCase();
const REMOTE_URL = resolveRemoteUrl();
const BEARER_TOKEN = readSecret("MCP_BEARER_TOKEN", ["MAP_BEARER_TOKEN"]);
const PROFILE_ID = process.env.MCP_PROFILE_ID || process.env.MAP_PROFILE_ID || "";
const RPC_TIMEOUT = Number(process.env.MCP_RPC_TIMEOUT || "30000");

const PROVIDER_TOOLS = {
  ppcprophet: {
    profiles: ["list_profiles", "get_profiles", "amazon_ads_list_profiles"],
    campaigns: ["list_campaigns", "search_campaigns", "get_campaigns", "amazon_ads_list_campaigns"],
    searchTerms: ["get_search_term_performance", "search_term_performance", "list_search_terms", "get_search_terms"],
  },
  marketplaceadpros: {
    profiles: ["list_profiles", "get_profiles", "profiles"],
    campaigns: ["list_campaigns", "get_campaigns", "campaigns", "amazon_ads_campaigns"],
    searchTerms: ["get_search_terms", "search_terms", "get_search_term_report", "search_term_report"],
  },
  custom: {
    profiles: ["list_profiles", "get_profiles", "profiles"],
    campaigns: ["list_campaigns", "get_campaigns", "campaigns"],
    searchTerms: ["list_search_terms", "get_search_terms", "search_terms", "search_term_performance"],
  },
};

let toolListCache = null;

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

function readSecret(name, aliases = []) {
  const names = [name, ...aliases];
  for (const envName of names) {
    const filePath = process.env[`${envName}_FILE`];
    if (!filePath) continue;
    try {
      return readFileSync(filePath, "utf8").trim();
    } catch {
      return "";
    }
  }
  for (const envName of names) {
    if (process.env[envName]) return process.env[envName];
  }
  return "";
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || HOST}`);

  try {
    if (req.method === "GET" && url.pathname === "/health") {
      await sendJson(res, 200, {
        ok: true,
        provider: PROVIDER,
        remoteConfigured: Boolean(REMOTE_URL),
        remoteUrl: safeRemoteUrl(),
        profileId: PROFILE_ID || null,
      });
      return;
    }

    if (req.method === "GET" && url.pathname === "/tools") {
      const tools = await listTools();
      await sendJson(res, 200, { provider: PROVIDER, tools });
      return;
    }

    if (req.method === "GET" && url.pathname === "/profiles") {
      const result = await callFirstTool("profiles", {});
      await sendJson(res, 200, { provider: PROVIDER, profiles: pickArray(result, ["profiles", "data", "items", "results"]) });
      return;
    }

    if (req.method === "GET" && url.pathname === "/campaigns") {
      const result = await callFirstTool("campaigns", profileArgs());
      await sendJson(res, 200, { provider: PROVIDER, campaigns: pickArray(result, ["campaigns", "data", "items", "results"]) });
      return;
    }

    if (req.method === "GET" && url.pathname === "/search-terms") {
      const result = await callFirstTool("searchTerms", profileArgs());
      await sendJson(res, 200, { provider: PROVIDER, searchTerms: pickArray(result, ["searchTerms", "search_terms", "data", "items", "results"]) });
      return;
    }

    if (req.method === "POST" && url.pathname === "/call") {
      const body = await readJson(req);
      const tool = String(body.tool || body.name || "").trim();
      if (!tool) {
        await sendJson(res, 400, { error: "Missing tool name" });
        return;
      }
      const result = await callTool(tool, body.arguments || body.args || {});
      await sendJson(res, 200, { provider: PROVIDER, tool, result });
      return;
    }

    await sendJson(res, 404, { error: "Not found" });
  } catch (error) {
    await sendJson(res, 502, {
      error: "MCP bridge request failed",
      detail: error.message,
      provider: PROVIDER,
      remoteConfigured: Boolean(REMOTE_URL),
    });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Amazon Ads MCP bridge running at http://${HOST}:${PORT}`);
  console.log(`Provider: ${PROVIDER}; remote: ${safeRemoteUrl() || "not configured"}`);
});

function resolveRemoteUrl() {
  if (process.env.MCP_REMOTE_URL) return process.env.MCP_REMOTE_URL;
  if (process.env.MAP_MCP_URL) return process.env.MAP_MCP_URL;
  if (PROVIDER === "ppcprophet") return process.env.PPCPROPHET_MCP_URL || "http://127.0.0.1:3000/mcp";
  if (PROVIDER === "marketplaceadpros") return process.env.MARKETPLACEADPROS_MCP_URL || "";
  return "";
}

function profileArgs(extra = {}) {
  return PROFILE_ID ? { profileId: PROFILE_ID, profile_id: PROFILE_ID, ...extra } : extra;
}

async function listTools() {
  if (toolListCache) return toolListCache;
  const result = await rpc("tools/list", {});
  toolListCache = result.tools || result.data?.tools || [];
  return toolListCache;
}

async function callFirstTool(kind, args) {
  const candidates = [
    envToolOverride(kind),
    ...(PROVIDER_TOOLS[PROVIDER]?.[kind] || []),
    ...(PROVIDER_TOOLS.custom[kind] || []),
  ].filter(Boolean);

  const available = await safeListTools();
  const availableNames = new Set(available.map((tool) => tool.name).filter(Boolean));
  const ordered = availableNames.size
    ? [...candidates.filter((name) => availableNames.has(name)), ...candidates.filter((name) => !availableNames.has(name))]
    : candidates;

  let lastError = null;
  for (const name of [...new Set(ordered)]) {
    try {
      return await callTool(name, args);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error(`No ${kind} tool candidates configured for provider ${PROVIDER}`);
}

async function safeListTools() {
  try {
    return await listTools();
  } catch {
    return [];
  }
}

function envToolOverride(kind) {
  const env = {
    profiles: "MCP_TOOL_LIST_PROFILES",
    campaigns: "MCP_TOOL_LIST_CAMPAIGNS",
    searchTerms: "MCP_TOOL_SEARCH_TERMS",
  };
  return process.env[env[kind]];
}

async function callTool(name, args) {
  const result = await rpc("tools/call", { name, arguments: args });
  return unwrapMcpResult(result);
}

async function rpc(method, params) {
  if (!REMOTE_URL) {
    throw new Error("MCP_REMOTE_URL is not configured for this provider");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), RPC_TIMEOUT);
  try {
    const response = await fetch(REMOTE_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...(BEARER_TOKEN ? { Authorization: `Bearer ${BEARER_TOKEN}` } : {}),
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }),
    });
    const body = await readRpcBody(response);
    if (!response.ok) {
      throw new Error(body?.error?.message || body?.message || `HTTP ${response.status}`);
    }
    if (body?.error) throw new Error(body.error.message || JSON.stringify(body.error));
    return body?.result ?? body;
  } finally {
    clearTimeout(timeout);
  }
}

async function readRpcBody(response) {
  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/event-stream")) {
    const dataLine = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line.startsWith("data:"));
    return dataLine ? JSON.parse(dataLine.slice(5).trim()) : {};
  }
  return text ? JSON.parse(text) : {};
}

function unwrapMcpResult(result) {
  if (!Array.isArray(result?.content)) return result;
  const parsed = result.content
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => tryParseJson(part.text));
  if (parsed.length === 1) return parsed[0];
  return parsed;
}

function pickArray(value, keys) {
  if (Array.isArray(value)) return value;
  for (const key of keys) {
    if (Array.isArray(value?.[key])) return value[key];
  }
  for (const key of keys) {
    if (Array.isArray(value?.data?.[key])) return value.data[key];
  }
  return [];
}

function tryParseJson(value) {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body too large"));
        req.destroy();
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

async function sendJson(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}

function safeRemoteUrl() {
  if (!REMOTE_URL) return "";
  try {
    const url = new URL(REMOTE_URL);
    if (url.password) url.password = "***";
    if (url.search) url.search = "";
    return url.toString();
  } catch {
    return REMOTE_URL;
  }
}
