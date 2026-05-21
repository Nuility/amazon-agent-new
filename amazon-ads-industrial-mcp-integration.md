# Amazon Ads 工业级 MCP 接入清单

## 推荐接入方式

当前项目保留现有工作台、Copilot、审批队列和本地 fallback 数据，通过新增的 `mcp-bridge.mjs` 接上游 Amazon Ads MCP server。

优先推荐两个 provider：

- `ppcprophet`：适合 profiles、账户诊断、search term performance、wasted spend、变化归因。
- `marketplaceadpros`：适合广告实体、reports、recommendations、experiments，以及后续 execute 层映射。

其他 Amazon 商品搜索、下单、PAAPI 类 MCP 暂不作为主链路，因为它们不是 Amazon Ads 投放管理方向。

## 当前项目已配置的能力

- 新增 `mcp-bridge.mjs`
- 新增 `.env.example`
- `server.py` 支持 `MAP_USE_MCP=1`
- 新增 `GET /api/profiles`
- `GET /api/campaigns` 优先读取 MCP bridge，失败回退 mock
- `GET /api/search-terms` 优先读取 MCP bridge，失败回退 mock
- `POST /api/chat` 会把 MCP profiles / campaigns / search terms 快照放入模型上下文
- 前端状态栏会显示 MCP provider
- 前端 connector roadmap 已替换为 `ppcprophet/amazon-ads-mcp` 与 `MarketplaceAdPros/amazon-ads-mcp-server`

## 启动 PPC Prophet

```powershell
$env:MCP_PROVIDER="ppcprophet"
$env:MCP_REMOTE_URL="http://127.0.0.1:3000/mcp"
$env:MCP_BEARER_TOKEN="your MCP token"
$env:MCP_PROFILE_ID="optional profile id"
node mcp-bridge.mjs
```

另开一个终端启动主应用：

```powershell
$env:MAP_USE_MCP="1"
$env:MCP_BRIDGE_URL="http://127.0.0.1:4190"
python server.py
```

## 启动 MarketplaceAdPros

```powershell
$env:MCP_PROVIDER="marketplaceadpros"
$env:MCP_REMOTE_URL="https://your-marketplaceadpros-mcp-endpoint.example.com/mcp"
$env:MCP_BEARER_TOKEN="your MarketplaceAdPros token"
$env:MCP_PROFILE_ID="optional profile id"
node mcp-bridge.mjs
```

另开一个终端启动主应用：

```powershell
$env:MAP_USE_MCP="1"
$env:MCP_BRIDGE_URL="http://127.0.0.1:4190"
python server.py
```

## 自定义工具名

如果上游 MCP server 的 tool 名称和默认候选不同，可以用环境变量覆盖：

```powershell
$env:MCP_TOOL_LIST_PROFILES="your_profiles_tool"
$env:MCP_TOOL_LIST_CAMPAIGNS="your_campaigns_tool"
$env:MCP_TOOL_SEARCH_TERMS="your_search_terms_tool"
```

## 验证端点

```text
GET http://127.0.0.1:4190/health
GET http://127.0.0.1:4190/tools
GET http://127.0.0.1:4190/profiles
GET http://127.0.0.1:4190/campaigns
GET http://127.0.0.1:4190/search-terms

GET http://127.0.0.1:4188/api/status
GET http://127.0.0.1:4188/api/profiles
GET http://127.0.0.1:4188/api/campaigns
GET http://127.0.0.1:4188/api/search-terms
```

## 下一步

建议先稳定只读链路：

1. profiles
2. campaigns
3. search terms
4. reports / performance
5. provider-aware execute mapping

写操作仍应走当前项目的 `preview -> approve -> execute -> log` 流程。
