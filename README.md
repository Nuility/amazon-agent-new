# Amazon Ads Copilot Prototype

This prototype turns industrial Amazon advertising platform patterns into an operator Copilot.

## What is inherited

- Pacvue-style commerce guardrails: inventory, Buy Box, margin, retail signals.
- Perpetua-style goal engine: target ACOS, launch, ranking, defense, profit harvest.
- Teikametrics-style bidding loop: frequent bid recommendations with net-profit constraints.
- Intentwise-style diagnostics: what changed, why it changed, and what action caused it.
- Scale Insights-style rules: composable automation rules with preview, cooldown, and rollback.
- Seller-friendly flows from Sellozo, Adbrew, and Helium 10: negative terms, keyword harvesting, campaign templates.

## Current prototype

- Campaign health table
- Industrial playbook library
- Platform inheritance map
- GitHub connector roadmap
- Copilot chat panel
- Local chat sessions with new conversation and history restore
- Pending approval queue
- Local MiniMax proxy at `POST /api/chat`
- Safe fallback response when no model key is configured
- Runnable local agent contracts for campaigns, search terms, action previews, execution, and operation logs

## Local run

Keep model keys on the server. Do not put them in browser code.

On Windows, you can start the prototype with one click:

```powershell
.\start.bat
```

If `MINIMAX_API_KEY` is not configured, the app still starts in local-agent
fallback mode and shows a warning in the terminal.

Create a local `.env` from `.env.example`:

```powershell
Copy-Item .env.example .env
```

Then set one of these values in `.env`:

```dotenv
MINIMAX_API_KEY=your MiniMax key
```

For servers, Docker, CI, or any host where secrets should live outside the
project directory, prefer a secret file:

```dotenv
MINIMAX_API_KEY_FILE=C:\secrets\minimax-api-key.txt
```

The app loads `.env` automatically. `.env` and `.env.*` are ignored by Git, so
the repository can move between machines while each host injects its own secret.
Environment variables still take precedence over values in `.env`.

```powershell
$env:MINIMAX_API_KEY="your MiniMax key"
python server.py
```

Node is also supported when your local environment allows it:

```powershell
$env:MINIMAX_API_KEY="your MiniMax key"
node server.mjs
```

Open:

```text
http://127.0.0.1:4188
```

Default model:

```text
MiniMax-M2.7
```

## Local data import

The app can read a local SQLite database before falling back to mock campaign
data. This is useful for user-owned exports such as:

```text
D:\云码道\测试数据\Campaign Analyze_B08V4R84R1.csv
```

Import the local Campaign Analyze CSV files into the project database:

```powershell
python import_local_data.py "D:\云码道\测试数据"
```

The importer writes to:

```text
data/ads-local.db
```

`data/` is ignored by Git so user campaign exports and local database files stay
out of the repository. You can override the database path with:

```dotenv
LOCAL_ADS_DB=data/ads-local.db
LOCAL_DATA_FIRST=1
```

When MCP is unavailable or returns no campaigns, `GET /api/campaigns` now reads
from this SQLite database before using the deterministic mock fallback. With
`LOCAL_DATA_FIRST=1`, the local database is used before MCP so local file testing
does not wait for an offline bridge.

## Chat sessions

The Copilot panel stores conversation sessions in browser local storage. `New`
starts a clean conversation, while the Chat History list restores prior questions
and answers. This is intentionally session history, not long-term account memory;
database-backed memory tables are reserved for a later step.

## Amazon Ads MCP bridge

This project can use an upstream Amazon Ads MCP server through the local bridge in
`mcp-bridge.mjs`. The app keeps the current UI, approval workflow, and local
fallback data while the bridge supplies production-shaped profiles, campaigns,
and search terms.

Recommended providers from `amazon-ads-industrial-mcp-integration.md`:

- `ppcprophet`: best fit for profile management, account diagnosis, search term
  performance, wasted spend, and change analysis.
- `marketplaceadpros`: best fit for Amazon Ads entities, reports,
  recommendations, and future execute-layer mapping.
- `custom`: any JSON-RPC MCP endpoint that supports `tools/list` and
  `tools/call`.

Start the bridge first:

```powershell
$env:MCP_PROVIDER="ppcprophet"
$env:MCP_REMOTE_URL="http://127.0.0.1:3000/mcp"
$env:MCP_BEARER_TOKEN="your MCP token"
$env:MCP_PROFILE_ID="optional profile id"
node mcp-bridge.mjs
```

For a server-side secret file, use `MCP_BEARER_TOKEN_FILE` instead of putting
the token directly in `.env`.

For MarketplaceAdPros:

```powershell
$env:MCP_PROVIDER="marketplaceadpros"
$env:MCP_REMOTE_URL="https://your-marketplaceadpros-mcp-endpoint.example.com/mcp"
$env:MCP_BEARER_TOKEN="your MarketplaceAdPros token"
$env:MCP_PROFILE_ID="optional profile id"
node mcp-bridge.mjs
```

Then start the app with MCP enabled:

```powershell
$env:MAP_USE_MCP="1"
$env:MCP_BRIDGE_URL="http://127.0.0.1:4190"
python server.py
```

Useful bridge checks:

```text
GET http://127.0.0.1:4190/health
GET http://127.0.0.1:4190/tools
GET http://127.0.0.1:4190/profiles
GET http://127.0.0.1:4190/campaigns
GET http://127.0.0.1:4190/search-terms
```

If the MCP server is offline, unavailable, or returns no rows, the main app falls
back to the local mock snapshots.

## Agent contract

Frontend calls:

```text
POST /api/chat
```

Request:

```json
{
  "prompt": "Run a full account diagnosis using the industrial playbook library.",
  "context": {
    "workspace": "US Brand Alpha",
    "selectedContext": "SP Auto Discovery",
    "metrics": {
      "adSales": 128430,
      "spend": 21905,
      "acos": 0.171,
      "tacos": 0.086
    },
    "industrialPlaybooks": [],
    "connectorRoadmap": []
  }
}
```

Response:

```json
{
  "answer": "Copilot response text",
  "actions": [
    {
      "title": "Preview negative keyword changes",
      "body": "Create a reviewable list before writing to Amazon Ads.",
      "payload": {
        "type": "NEGATIVE_KEYWORD_PREVIEW"
      }
    }
  ]
}
```

## Local API contracts

- `GET /api/status`
- `GET /api/profiles`
- `GET /api/campaigns`
- `GET /api/search-terms`
- `GET /api/playbooks`
- `GET /api/operation-logs`
- `POST /api/chat`
- `POST /api/actions/preview`
- `POST /api/actions/execute`

Every account-changing action should flow through `preview -> approve -> execute -> log`.
