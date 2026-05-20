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
- Pending approval queue
- Local MiniMax proxy at `POST /api/chat`
- Safe fallback response when no model key is configured
- Runnable local agent contracts for campaigns, search terms, action previews, execution, and operation logs

## Local run

Keep model keys on the server. Do not put them in browser code.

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

- `GET /campaigns`
- `GET /search-terms`
- `POST /actions/preview`
- `POST /actions/execute`
- `GET /operation-logs`

Every account-changing action should flow through `preview -> approve -> execute -> log`.
