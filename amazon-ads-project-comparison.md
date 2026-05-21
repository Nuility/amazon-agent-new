# Amazon Ads 参考项目对比

生成时间：2026-05-21

## 当前项目结论

当前项目 `amazon-agent-new` 更像一个 **Amazon Ads Copilot 原型**，不是已经接通真实 Amazon Ads 投放账户的生产级投放系统。

现状特征：

- 有前端工作台、诊断面板、审批流和聊天入口
- 后端提供本地 API：`/api/campaigns`、`/api/search-terms`、`/api/chat`、`/api/actions/preview`、`/api/actions/execute`
- `server.py` 里的 campaign / search term 数据是本地常量
- `/api/chat` 只是在有 `MINIMAX_API_KEY` 时转发到 MiniMax；没有接入 Amazon Ads OAuth、profile、report、campaign mutation
- “执行”目前只是写本地 `OPERATION_LOGS`，不是真正写入 Amazon Ads 账户

关键依据：

- `amazon-agent-new/server.py:18` `CAMPAIGNS = [...]`
- `amazon-agent-new/server.py:66` `SEARCH_TERMS = [...]`
- `amazon-agent-new/server.py:112` `/api/campaigns`
- `amazon-agent-new/server.py:134` `/api/chat`
- `amazon-agent-new/server.py:151` `/api/actions/execute`
- `amazon-agent-new/README.md:107` `preview -> approve -> execute -> log`

## 已克隆的参考仓库

### 1. `comparison-repos/amazon-ads-mcp`

来源：<https://github.com/ppcprophet/amazon-ads-mcp>

定位：

- 这是一个 **已经实现真实 Amazon 广告数据访问和部分写操作的 MCP 服务**
- 更偏向“AI 助手/Agent 基础设施”，不是传统可视化后台

已实现能力：

- campaign 查询、搜索、详情
- campaign 状态修改、预算修改
- keyword 查询、出价修改、状态修改
- campaign performance、search term performance、wasted spend、diagnose change
- profile 管理

关键依据：

- `comparison-repos/amazon-ads-mcp/README.md`
- `comparison-repos/amazon-ads-mcp/src/index.ts`

和当前项目的差异：

- 它连的是 **真实广告数据源**，你当前项目是本地 mock 数据
- 它有 **真实 campaign / keyword 写接口**，你当前项目只有 preview/execute 的本地演示
- 它有 **profile 概念、时间范围查询、排序筛选、诊断工具**，你当前项目还没有真实 profile 和报表层
- 它是 **MCP 工具服务**，你当前项目是 **带 UI 的 Copilot 原型**

适合借鉴：

- 优先借鉴它的工具边界设计：`list_campaigns`、`update_campaign_budget`、`update_keyword_bid`、`get_campaign_performance`
- 如果你想把当前项目升级成“真 Agent”，它是最值得先对接的一类

### 2. `comparison-repos/amazon-ads-mcp-server`

来源：<https://github.com/MarketplaceAdPros/amazon-ads-mcp-server>

定位：

- 这是一个 **真实 Amazon Ads MCP 连接器**
- 需要 MarketplaceAdPros 账户和 token

已实现能力：

- Sponsored Products / Brands / Display 资源访问
- campaign、ad group、keyword、product ads、targeting
- report 查询
- recommendations / experiments（依赖订阅计划）

关键依据：

- `comparison-repos/amazon-ads-mcp-server/README.md`

和当前项目的差异：

- 它已经打通真实广告资源访问，你当前项目还没打通
- 它偏 **连接层 / 数据层**，你当前项目偏 **交互层 / UI 层**
- 它没有你当前项目这种完整前端操作台；你当前项目反而在产品形态上更完整

适合借鉴：

- 适合作为你当前项目未来的 **真实数据接入层**
- 但它本身不提供你现在已有的“审批队列 + 可视化工作台”体验

### 3. `comparison-repos/python-amazon-ad-api`

来源：<https://github.com/denisneuf/python-amazon-ad-api>

定位：

- 这是一个 **Python Amazon Ads API SDK**
- 不是完整投放平台，但底层能力覆盖很广

已实现能力：

- Sponsored Products / Brands / Display / DSP 多类 API 封装
- Campaigns、Keywords、Negative Keywords、Targets、Reports
- 推荐词、negative targeting、report 下载等

关键依据：

- `comparison-repos/python-amazon-ad-api/README.md`
- `comparison-repos/python-amazon-ad-api/ad_api/api/...`

和当前项目的差异：

- 它提供的是 **真实 Amazon Ads API Python 封装**
- 你当前项目的后端也是 Python，因此 **技术栈最贴近**
- 它没有现成的 Copilot UI / approval workflow / agent reasoning 层
- 如果你想在现有 `server.py` 基础上继续做，接这个仓库的 SDK 最顺手

适合借鉴：

- 把你现在的 `/api/campaigns`、`/api/search-terms`、`/api/actions/execute` 改造成真实调用时，最适合拿它做 Python 接入层

### 4. `comparison-repos/amazon-ads-api`

来源：<https://github.com/whitebox-co/amazon-ads-api>

定位：

- 这是一个 **TypeScript Amazon Ads API SDK**
- 类型完整、自动生成程度高

已实现能力：

- token/refresh token 管理
- 大量 Amazon Ads OpenAPI 生成的 typed client
- campaign management、reports、negative keywords 等完整模型

关键依据：

- `comparison-repos/amazon-ads-api/README.md`
- `comparison-repos/amazon-ads-api/src/apis/models/...`

和当前项目的差异：

- 它更强在 **TS 类型系统和 OpenAPI 生成能力**
- 你当前项目前端是 JS、后端是 Python，直接接入成本比 Python SDK 更高
- 它依旧不是完整投放工作台，而是底层 SDK

适合借鉴：

- 如果后续考虑把后端迁到 Node / TypeScript，可以把它作为主 SDK 候选

## 哪些算“已经实现了亚马逊广告投放项目”

如果按“已经能接真实 Amazon Ads 数据并执行一部分广告操作”来定义，优先级如下：

1. `amazon-ads-mcp`
2. `amazon-ads-mcp-server`
3. `python-amazon-ad-api`
4. `amazon-ads-api`

但它们的性质不完全一样：

- `amazon-ads-mcp` / `amazon-ads-mcp-server`：更接近“可用的 agent/tool 服务”
- `python-amazon-ad-api` / `amazon-ads-api`：更接近“底层开发 SDK”

如果按“像你现在这个项目一样，既有产品界面又能真实投放”来定义：

- 这次找到的开源项目里，**没有一个直接等价于你当前这个前端原型 + 审批流 + Copilot 工作台 + 真实 Amazon Ads 接口 的完整组合**
- 现实中更常见的是：**SDK / MCP 连接器 + 你自己的业务 UI 和审批流**

## 与当前项目的核心差距

你当前项目已经有的：

- 产品化前端
- Agent 交互体验
- 诊断式文案和 playbook
- preview / approve / execute / log 这套安全流程

参考项目已经有、但你当前项目缺少的：

- Amazon Ads OAuth / token / refresh token
- 真实 profile 体系
- 真实 campaign / keyword / targeting / negative keyword 数据模型
- 真实报表与时间范围查询
- 真实写操作：改预算、改状态、改 bid、加 negative
- Marketplace / region / scope / rate limit / retry / schema version 处理

## 最推荐的整合方向

### 方案 A：在当前 Python 后端上接 `python-amazon-ad-api`

最适合当前项目，因为：

- 你现有后端就是 Python
- 可以保留现有 UI、审批流和 Copilot 体验
- 改造成本最低

建议落地顺序：

1. 先接真实 `profiles` 和 `campaigns`
2. 再接 `search terms / reports`
3. 再接 `budget / bid / status / negative keyword` 的 execute
4. 最后把 `preview` 和真实 mutation 做成严格审批链路

### 方案 B：把 `amazon-ads-mcp` 当成真实工具层

适合你想做：

- LLM Agent 直接调工具
- 自然语言诊断和半自动优化
- 少写一层 Amazon Ads 对接代码

代价：

- 你要适配 MCP 调用方式
- 仍需要把现有 UI 和审批流与 MCP 工具结果整合起来

## 本次下载位置

- `comparison-repos/amazon-ads-mcp`
- `comparison-repos/amazon-ads-mcp-server`
- `comparison-repos/python-amazon-ad-api`
- `comparison-repos/amazon-ads-api`

