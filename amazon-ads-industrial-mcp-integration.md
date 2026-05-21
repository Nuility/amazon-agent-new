# Amazon Ads 工业级 MCP 接入清单

生成时间：2026-05-21

## 1. 结论

结合公开仓库和项目说明，当前更接近“工业级、已落到真实 Amazon Ads 数据与工具层”的 MCP 项目，优先推荐这两个：

1. `ppcprophet/amazon-ads-mcp`
2. `MarketplaceAdPros/amazon-ads-mcp-server`

它们都不是传统投放后台，而是 **给 Agent / Copilot / LLM 调用的 Amazon Ads MCP 工具层**。这和你们当前项目的产品形态是互补的：

- 你们当前项目强在 UI、审批流、Copilot 工作台
- 这些项目强在真实广告数据和可调用工具

最合适的接法不是替换现有前端，而是把它们作为当前 `mcp-bridge.mjs` 的上游 MCP 服务。

## 2. 已验证可接入的项目

### 2.1 PPC Prophet

- 仓库：<https://github.com/ppcprophet/amazon-ads-mcp>
- 定位：Amazon Advertising MCP server
- 特点：
  - 有 27+ Amazon Advertising tools
  - 支持 campaign performance、search term performance、wasted spend、diagnose change
  - 支持 profile 管理
  - 支持部分写操作，例如 budget / status / keyword bid
  - 更偏分析、诊断、规则与 Agent 场景

更适合你们接它做：

- 账户诊断
- wasted spend 分析
- 搜索词分析
- 原因归因
- profile 管理

### 2.2 MarketplaceAdPros

- 仓库：<https://github.com/MarketplaceAdPros/amazon-ads-mcp-server>
- 定位：Amazon Ads MCP server
- 特点：
  - 覆盖 Sponsored Products / Sponsored Brands / Sponsored Display
  - 覆盖 campaigns、ad groups、keywords、product ads、targeting
  - 支持 reports
  - 还有 recommendations / experiments 等能力
  - 更偏资源访问和广告实体管理

更适合你们接它做：

- 广告实体读取
- 广告资源管理
- 报表查询
- 作为 execute 层的上游候选

## 3. 暂不纳入的 MCP 项目

这次也检索到了其他 Amazon 相关 MCP，但不建议加入当前项目主链路：

- `rigwild/mcp-server-amazon`
- `Fewsats/amazon-mcp`
- `jademind/mcp-amazon-paapi`

原因：

- 它们更偏 Amazon 商品搜索、下单、PAAPI，不是 Amazon Ads 投放管理
- 和你们当前做的 Amazon Ads Copilot 方向不一致

## 4. 本项目已完成的接入改造

为了让当前原型能直接兼容上述工业级 MCP，我已经把桥接层做了以下增强：

- `mcp-bridge.mjs` 现在支持 `MCP_PROVIDER`
- 内置 `marketplaceadpros` 和 `ppcprophet` 两个 provider preset
- 支持更通用的环境变量：
  - `MCP_REMOTE_URL`
  - `MCP_BEARER_TOKEN`
  - `MCP_PROFILE_ID`
- 仍兼容原先的：
  - `MAP_MCP_URL`
  - `MAP_BEARER_TOKEN`
  - `MAP_PROFILE_ID`
- 增加了桥接端点：
  - `GET /profiles`
- 补充了 provider 级工具名候选：
  - campaign tools
  - search term tools
  - profile tools

## 5. 如何接入

### 5.1 接入 PPC Prophet

先启动桥接层：

```powershell
$env:MCP_PROVIDER="ppcprophet"
$env:MCP_BEARER_TOKEN="your PPC Prophet token"
node amazon-agent-new/mcp-bridge.mjs
```

再启动主应用：

```powershell
$env:MAP_USE_MCP="1"
$env:MCP_BRIDGE_URL="http://127.0.0.1:4190"
python amazon-agent-new/server.py
```

### 5.2 接入 MarketplaceAdPros

先启动桥接层：

```powershell
$env:MCP_PROVIDER="marketplaceadpros"
$env:MCP_BEARER_TOKEN="your MarketplaceAdPros token"
$env:MCP_PROFILE_ID="optional-profile-id"
node amazon-agent-new/mcp-bridge.mjs
```

再启动主应用：

```powershell
$env:MAP_USE_MCP="1"
$env:MCP_BRIDGE_URL="http://127.0.0.1:4190"
python amazon-agent-new/server.py
```

### 5.3 接自定义兼容 MCP

```powershell
$env:MCP_PROVIDER="custom"
$env:MCP_REMOTE_URL="https://your-mcp-endpoint.example.com/mcp"
$env:MCP_BEARER_TOKEN="your token"
node amazon-agent-new/mcp-bridge.mjs
```

## 6. 推荐接入顺序

建议不要一上来就把所有 MCP 能力都接进 UI，而是按下面顺序推进：

1. `profiles`
2. `campaigns`
3. `search-terms`
4. `reports / performance`
5. `execute` 类写操作

原因：

- 先把只读链路打通，风险最低
- 先验证数据模型映射，再做写操作更稳
- 你们当前最大优势还是审批流，不必急着跳过 preview 直接写账户

## 7. 推荐分工

如果从“最短落地路径”考虑，我建议这样分工：

- `PPC Prophet` 主要用于诊断、分析、wasted spend、变化归因
- `MarketplaceAdPros` 主要用于广告实体、资源访问、报表、后续 execute 候选
- 你们当前项目继续负责：
  - 工作台 UI
  - approval queue
  - preview / approve / execute / log
  - action schema
  - rule simulation

## 8. 下一步建议

在已经把 MCP 加入桥接层的前提下，下一步最值得做的是：

1. 给 `server.py` 新增 `GET /api/profiles`
2. 前端增加 profile selector
3. 把 campaigns / search terms 从纯 mock 切到“优先 MCP，失败再 fallback”
4. 为 execute action 增加 provider-aware tool mapping
5. 把“诊断动作”和“真实写动作”分层

这样改完之后，这个项目就不只是“参考工业级 Amazon Ads 产品”，而是能真正站在工业级 MCP 工具之上运行。
