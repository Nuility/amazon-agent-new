# Amazon Ads 投放平台智能体工业级差距分析

> 日期：2026-05-21  
> 对象：当前 `amazon-agent-new` 原型项目  
> 结论：本项目已经有“广告运营 Copilot 的产品壳、审批理念、MiniMax 代理、MCP 读链路雏形”，但距离工业级投放平台智能体还差一个真实可执行的广告操作系统：真实账户接入、平台操作目录、结构化动作、执行安全、持续优化、可观测与企业治理。

## 1. 当前项目定位

当前项目更接近“Amazon Ads Copilot 原型”，而不是完整的工业级广告投放智能体。它已经具备以下雏形：

- 前端工作台：campaign health、search terms、playbook library、approval queue、Copilot chat。
- 本地智能体接口：`POST /api/chat`，支持 MiniMax 代理和本地 fallback。
- 安全理念：所有账户变更先走 `preview -> approve -> execute -> log`。
- MCP 桥接：`mcp-bridge.mjs` 可以优先从上游 MCP 读取 `profiles / campaigns / search-terms`。
- 参考竞品模式：Pacvue、Perpetua、Teikametrics、Intentwise、Scale Insights、Sellozo、Adbrew、Helium 10 等理念已经被写入 UI 和 README。

但当前主要能力仍是“演示型”：

- 前端核心数据仍来自 `app.js` 静态 mock，未真正绑定 `/api/campaigns`、`/api/search-terms`、`/api/profiles`。
- `POST /api/actions/execute` 只写本地 operation log，没有调用 Amazon Ads API，也没有调用自研广告投放平台的真实操作接口。
- MCP 只覆盖 profiles、campaigns、search terms 三类读取，不覆盖 reporting、targets、keywords、budgets、recommendations、DSP、AMC、Marketing Stream、SP-API retail signals 等。
- 智能体没有稳定的工具调用协议、动作 schema、权限模型、幂等执行、回滚、审计、队列和失败恢复。
- 当前中文文案存在明显乱码，需要先修复编码与可读性，否则产品可信度会受影响。

## 2. 工业级标杆意味着什么

### 2.1 Amazon 官方能力基线

Amazon Ads API 官方定位是“程序化规划、激活、衡量广告策略”，支持 campaign/reporting 管理、自动 bid/keyword/budget 优化，并覆盖 sponsored ads、Streaming TV、Amazon DSP、Amazon Marketing Cloud、Amazon Marketing Stream 等产品能力。  
参考：[Amazon Ads API](https://advertising.amazon.com/en-gb/about-api)、[Advanced Tools Center](https://advertising.amazon.com/API/docs/en-us)

Amazon Ads MCP Server 公开测试说明了未来 agent 的标准形态：智能体通过 MCP 将自然语言转成结构化 API 调用，并且不只是单点 API，而是预构建多步骤工作流，例如创建账户、生成报告、启动广告活动、扩展国家/地区、创建完整 Sponsored Products campaign。  
参考：[Amazon Ads MCP Server open beta](https://advertising.amazon.com/zh-cn/library/news/amazon-ads-mcp-server-open-beta)

Amazon Marketing Stream 提供小时级、近实时的 campaign metrics 和 campaign changes，可支持日内调价、预算耗尽预警、ASIN 不可投放提醒、实时通知和连续同步。  
参考：[Amazon Marketing Stream](https://advertising.amazon.com/library/guides/amazon-marketing-stream)

AMC 是隐私安全 clean room，支持跨媒体/跨来源洞察、受众创建、报告查询、信号上传，并且 AMC API 已并入 Amazon Ads API 体系。  
参考：[Amazon Marketing Cloud](https://advertising.amazon.com/solutions/products/amazon-marketing-cloud/)、[AMC API available on Amazon Ads API](https://advertising.amazon.com/resources/whats-new/amc-api-available-on-amazon-ads-api/)

Amazon DSP campaign / creative APIs 已 GA，可程序化创建、读取、更新 DSP campaigns、ad groups、targets、creatives，并和 audience、deal、performance reporting 联动做优化。  
参考：[Amazon DSP campaign and creative APIs](https://advertising.amazon.com/en-gb/resources/whats-new/amazon-dsp-campaign-and-creative-api-are-now-available)

SP-API 是广告智能体做“商业约束”的另一半来源：库存、订单、商品、价格、可售状态、Listing、Buy Box/retail 相关信号，需要和广告动作联动。  
参考：[Selling Partner API](https://developer-docs.amazon.com/sp-api/)

### 2.2 工业级 SaaS / Agent 标杆

Pacvue 已经把自己定位为 AI-powered Commerce Media OS，强调 retail media + commerce management、100+ retailers、实时自动化、洞察、报告、推荐、审批式执行、AMC query/audience/report agent。  
参考：[Pacvue](https://pacvue.com/)

Perpetua 的核心是 goal-based ad engine：用户设置 target ACOS、daily budget、launch/rank/share-of-voice 等目标，系统持续自动出价和优化，并支持小时级策略与 full-funnel tactics。  
参考：[Perpetua Amazon Advertising Software](https://perpetua.io/amazon-advertising-software/)

Quartile 强调多渠道、实时数据、动态出价、小时级 placement adjustment、per-ASIN granular campaigns、专家服务和规模化托管。  
参考：[Quartile](https://www.quartile.com/)

PPC Prophet 的 Amazon Ads MCP 已列出 27+ tools：campaign/search term/ASIN/match type/day-of-week/platform performance、wasted spend、diagnose change、campaign/keyword write tools、rules activity、profile management，并提供 MCP widgets。  
参考：[ppcprophet/amazon-ads-mcp](https://github.com/ppcprophet/amazon-ads-mcp)

KuudoAI 的 Amazon Ads MCP SDK 覆盖 profiles、reporting、Sponsored Products/Brands/Display、DSP、AMC、Attribution、recommendations、creatives、change history、Marketing Stream、exports、media planning，并强调 Pydantic typing、validation、error handling、Docker、tests、multi-region。  
参考：[KuudoAI/amazon_ads_mcp](https://github.com/KuudoAI/amazon_ads_mcp)

## 3. 差距总览

| 维度 | 工业级要求 | 当前项目状态 | 差距等级 |
|---|---|---|---|
| 真实账户接入 | LWA/OAuth、profiles、multi-account、multi-marketplace、token refresh | 只有 env token 与 MCP bridge 配置 | P0 |
| 数据读取 | campaigns、ad groups、targets、keywords、reports、search terms、recommendations、DSP、AMC、Stream | 只接 profiles/campaigns/search terms，且 UI 仍用 mock | P0 |
| 执行动作 | create/update/delete campaign、bid、budget、target、negative、status、rule | execute 只写本地日志 | P0 |
| 平台操作能力 | 智能体能操作“我们的广告投放平台”内的页面、对象、流程、规则和任务 | 还没有自研平台 operation catalog / domain API | P0 |
| 安全审批 | preview diff、risk score、RBAC、approval policy、幂等、rollback、audit | 只有概念型 approval queue | P0 |
| 优化智能 | goal engine、bid loop、预算 pacing、否词/拓词、dayparting、实验、归因 | 主要是静态 playbook + 文本建议 | P1 |
| 实时性 | Marketing Stream、事件队列、通知、自动调度 | 没有流式数据和后台任务 | P1 |
| 商业约束 | 库存、Buy Box、价格、毛利、订单、organic rank、SP-API | UI 有字段，未接真实数据 | P1 |
| AMC/DSP | AMC SQL/audience、DSP campaign/creative/targeting | 只在 roadmap 中出现 | P2 |
| 企业治理 | team、tenant、权限、审计、SLA、监控、告警、合规 | 单机本地原型 | P1 |
| 工程质量 | tests、typed schema、CI、observability、rate-limit、retry | 基础服务可运行，但缺少测试与生产运行机制 | P1 |
| 产品体验 | 真实数据驱动、可解释、可撤销、可追踪 | UI 完成度不错，但数据/执行不真实，且有乱码 | P0 |

## 4. 最关键的缺口

### 4.1 缺“平台操作目录”

用户最终应该能够通过智能体操作我们的广告投放平台，而不只是问答。因此必须先定义一份平台 operation catalog。

建议最小目录：

| 操作域 | 必需动作 |
|---|---|
| Account/Profile | 选择广告账户、切换 marketplace、同步权限、读取账户状态 |
| Campaign | 创建、暂停、启用、改预算、改名称、复制、归档 |
| Ad group | 创建、暂停、启用、迁移 targets/keywords |
| Keyword/Target | 新增、暂停、改 bid、改 match type、添加 negative |
| Search term | 收割为 exact/phrase、加入否词、降价观察、导出 review list |
| Budget/Pacing | 日预算调整、预算迁移、超支保护、日内预算规则 |
| Rule | 创建规则、模拟规则、启用/暂停、查看历史、回滚 |
| Report | 生成周报/月报、what changed、why changed、action impact |
| AMC | 生成 SQL、跑查询、创建 audience、解释结果 |
| DSP | 创建/更新 campaign、ad group、target、creative association |

每个操作都要有结构化 schema：

```json
{
  "operation": "keyword.update_bid",
  "accountId": "xxx",
  "profileId": "xxx",
  "campaignId": "xxx",
  "keywordId": "xxx",
  "before": { "bid": 1.2 },
  "after": { "bid": 0.95 },
  "reason": "ACOS 91%, 74 clicks, 3 orders",
  "risk": "medium",
  "requiresApproval": true,
  "idempotencyKey": "profile-campaign-keyword-date-action"
}
```

没有这层，智能体无法可靠操作平台，只能“建议用户去做”。

### 4.2 缺真实数据闭环

现在智能体能收到 mock campaign/search term context，但工业级智能体需要完整闭环：

1. 从 Amazon Ads API / MCP / 自研平台数据库读取真实对象。
2. 把对象统一成内部 canonical model。
3. 智能体基于 canonical model 生成结构化 actions。
4. preview 服务计算 diff、风险、影响范围、回滚方式。
5. 用户审批后进入 execution queue。
6. 执行器调用 Amazon Ads API 或自研平台 API。
7. 写入 audit log、change history、operation impact。
8. 后续 report/diagnosis 能回答“这次动作带来了什么结果”。

### 4.3 缺执行安全

工业级广告智能体的核心不是“敢执行”，而是“可控地执行”。

当前需要补齐：

- 权限：谁能创建 campaign，谁能改 budget，谁只能看 report。
- 审批策略：小额 bid change 可一键批准，大额 budget 或 DSP creative 必须二次审批。
- 幂等：重复点击、重试、超时不能造成重复变更。
- 预检：库存、Buy Box、预算上限、广告状态、目标 ACOS、API rate limit。
- 回滚：每个 action 记录 before state，可生成 rollback action。
- 失败恢复：部分成功、部分失败时要能展示准确状态。
- 审计：保留 prompt、输入数据版本、模型输出、审批人、执行人、API response。

### 4.4 缺优化引擎

竞品不是单纯聊天机器人，而是有长期运行的 optimization engine。

至少需要四类引擎：

- Goal engine：按 ASIN/campaign 定义 launch、rank push、profit harvest、defense、clearance 等目标。
- Bid engine：按 keyword/target/search term 计算 bid 建议，支持 cooldown、上下限、净利润、CVR、CPC、placement。
- Search term engine：自动识别 winner、waste、candidate、negative、exact isolation。
- Budget engine：预算 pacing、日内分配、活动期策略、跨 campaign reallocation。

LLM 应该负责编排、解释、生成策略和处理例外；确定性引擎负责计算、约束和执行。

### 4.5 缺实时与历史数据基础设施

Marketing Stream、AMC、DSP、SP-API 都意味着项目需要数据层，而不是只靠实时 API 请求：

- 原始事件表：campaign changes、hourly metrics、search term reports、budget events。
- 快照表：campaign/ad group/keyword/target 当前状态。
- 宽表：ASIN x campaign x keyword x day/hour performance。
- 归因表：动作前后对比、rule run impact、人工审批 impact。
- 数据质量：延迟、缺失、重复、币种、时区、marketplace 对齐。

没有数据仓库和事件队列，智能体很难做“why changed”和“what happened after my action”。

## 5. 和主要标杆的具体差距

| 标杆 | 它的强项 | 当前项目差距 | 应该补什么 |
|---|---|---|---|
| Amazon Ads MCP Server | 官方结构化工具、多步骤工作流、创建/更新/删除 campaigns、报告、账单、财务 | 只有自建 bridge 和少量读接口 | 接官方 MCP 或等价工具层；把工具映射到平台 operation catalog |
| Pacvue Agent | 报告、分析、推荐、审批执行、AMC SQL/audience/report、commerce media OS | 只有静态 playbook 和本地审批 UI | 做真实报告生成、impact 追踪、AMC assistant、平台内审批执行 |
| Perpetua | target ACOS + daily budget 的 goal engine、always-on bid optimization、小时级策略 | 目标只是文案，没有目标对象和优化循环 | 建 goal object、bid policy、daily/hourly optimizer |
| Quartile | 多渠道、per-ASIN granular campaigns、实时动态 bid/placement | 单 Amazon Ads mock，未接多渠道/多市场 | 先完成 Amazon 单渠道闭环，再抽象 channel adapter |
| PPC Prophet MCP | 27+ Amazon Ads tools、wasted spend、diagnose change、write tools、rules activity | 当前 bridge 只选 profiles/campaigns/search terms | 扩展 MCP tool mapping，优先接 performance、wasted spend、diagnose、write |
| KuudoAI MCP SDK | 广覆盖、typed models、validation、error handling、Docker/tests/multi-region | 本项目缺 typed schema、tests、生产级错误面 | 引入 schema validation、错误提示、测试和 Docker 化 |

## 6. 建议路线图

### Phase 0：修复原型可信度

- 修复 HTML/JS/Markdown 中文乱码。
- 前端从 `/api/profiles`、`/api/campaigns`、`/api/search-terms` 拉取数据，停止主界面依赖静态 mock。
- 给 `/api/actions/preview` 和 `/api/actions/execute` 增加结构化 schema 校验。
- 增加最小测试：API status、chat fallback、preview、execute、MCP bridge fallback。
- 明确 README：当前是 prototype，不承诺已经改动真实广告账户。

### Phase 1：做真实读链路

- 接 Amazon Ads OAuth / LWA / profiles / marketplace。
- 建 canonical model：Profile、Campaign、AdGroup、Keyword、Target、SearchTerm、Budget、Rule、Operation。
- 扩展 MCP bridge 或直接 Ads API SDK：reporting、campaign details、ad groups、keywords、targets、negative keywords。
- 后端落库：至少 SQLite/Postgres 保存快照、操作日志、审批状态。

### Phase 2：做平台操作智能体

- 定义自研广告投放平台 operation catalog。
- 每个 action 都必须输出结构化 JSON，而不是纯文本建议。
- preview 服务生成 diff、risk、policy check、estimated impact。
- execute 服务进入任务队列，调用自研平台 API 或 Amazon Ads API。
- 完成首批可执行动作：改预算、改 bid、暂停 keyword/target、添加 negative keyword、生成 report。

### Phase 3：做优化引擎

- Goal engine：target ACOS / ROAS / rank / defense / launch。
- Search term engine：waste、winner、harvest、negative、exact isolation。
- Bid engine：bid recommendation、cooldown、上下限、库存和毛利约束。
- Budget engine：pacing、reallocation、dayparting。
- What-changed diagnosis：把 metric delta 拆成 CPC、CVR、AOV、budget、bid、traffic、inventory 等贡献。

### Phase 4：接实时、AMC、DSP、SP-API

- Marketing Stream：小时级 metrics、campaign changes、预算耗尽、ASIN ineligible。
- SP-API：库存、订单、价格、Listing、可售状态。
- AMC：自然语言生成 SQL、查询执行、受众创建、结果解释。
- DSP：campaign/ad group/target/creative API 管理。

### Phase 5：企业化

- 多租户、团队、RBAC、审批流、审计日志。
- API rate limit、retry、backoff、dead letter queue。
- SLA、监控、告警、成本追踪。
- CI/CD、Docker、环境隔离、密钥管理。
- 安全合规：最小权限、敏感数据脱敏、数据保留策略。

## 7. P0 待办清单

1. 修复乱码和 UI 可信度问题。
2. 前端真实消费后端 API，不再只展示 mock。
3. 定义 `Operation` / `ActionPreview` / `ExecutionResult` schema。
4. 把 approval queue 从前端内存迁到后端持久化。
5. 接入真实 Amazon Ads profiles/campaigns/search terms 读取。
6. 将 `execute` 从“写日志”改为“执行队列 + adapter”，即使第一版 adapter 只支持 sandbox/test account。
7. 加入 idempotency key、risk policy、rollback payload。
8. 建第一批工业级动作：negative keyword、keyword bid、campaign budget、campaign status。
9. 为每个动作保存 prompt、context snapshot、diff、审批人、执行结果。
10. 写基础自动化测试和本地启动健康检查。

## 8. 最短可行工业化目标

如果目标是尽快让用户“能够用我们的平台进行广告投放平台操作”，第一阶段不要追求全量 Pacvue/Perpetua，而应该完成一个窄而真的闭环：

> 用户问：“找出浪费搜索词并帮我处理。”  
> 智能体读取真实 search term report -> 找出 high-click zero-order terms -> 生成 negative keyword preview -> 展示影响 campaign/ad group -> 用户批准 -> 后端执行添加 negative keywords -> 写 audit log -> 第二天报告动作效果。

这个闭环跑通后，再扩展到 bid、budget、campaign creation、AMC、DSP。工业级不是从大而全开始，而是从一个真实、可审计、可回滚、可复用的操作闭环开始。

