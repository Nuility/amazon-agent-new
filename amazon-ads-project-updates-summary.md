# Amazon Ads 项目修改整合说明

生成时间：2026-05-21

## 1. 这次整合包含什么

这份文档把前面几轮工作统一整理到一个地方，覆盖四部分内容：

- 当前项目与工业级 Amazon Ads 项目的差距
- 项目后续可改进方向和优先级
- 已检索到的工业级 Amazon Ads MCP 项目
- 为接入这些 MCP 已经完成的代码和文档修改

如果后面你只想维护一份总说明，可以以这份文档为主。

## 2. 当前项目现状判断

当前项目 `amazon-agent-new` 的定位更接近一个 **Amazon Ads Copilot 原型**，已经具备：

- 工作台式前端界面
- Copilot 对话入口
- `preview -> approve -> execute -> log` 的安全流程
- MCP bridge 预留能力

但它和“工业级、已落到真实 Amazon Ads 投放执行层”的项目相比，还存在明显差距。

当前主要问题：

- campaign 和 search term 仍大量依赖 mock 数据
- 前后端各维护一套示例数据，数据源不统一
- execute 还没有完全变成真实 Amazon Ads 变更执行层
- 认证、profile、marketplace、report、entity model 还不完整
- 规则引擎、审计、持久化、回滚还不够生产化

## 3. 和工业级项目的核心差距

### 3.1 真实广告账户接入不足

当前系统仍主要停留在原型层，尚未完整具备：

- Amazon Ads OAuth / token / refresh token
- profile 体系
- marketplace / region 处理
- 真实报表读取链路

### 3.2 可执行投放实体不完整

当前更偏 campaign 和 search term 展示，还缺少这些生产级投放对象：

- profiles
- portfolios
- ad groups
- keywords
- negative keywords
- product targeting
- negative targeting
- product ads
- budget rules
- report jobs

### 3.3 分析闭环不完整

当前能给出建议，但分析闭环还不够完整，缺少：

- campaign performance
- search term performance
- wasted spend detection
- 周期对比
- 波动归因
- 变更影响解释

### 3.4 执行闭环不完整

当前有 preview / approve / execute 的产品流程，但 execute 还不完全等同于“可靠的真实写操作”。

### 3.5 工程化不足

当前项目还缺：

- 持久化存储
- 审批历史
- 执行审计
- 幂等控制
- 失败重试
- 测试体系

## 4. 建议的项目改进方向

### P0：最优先

- 接入真实 Amazon Ads 认证与 profile
- 打通真实 campaign / search terms / reports 读取
- 建立统一后端数据源
- 定义标准化 action schema

### P1：明显提升项目能力

- 接入真实写操作：budget / status / bid / negative keyword
- 增加审批日志和执行日志
- 增加 wasted spend、波动归因、周期对比
- 建立最小持久化

### P2：走向成熟产品

- 规则引擎
- 回滚机制
- 批量审批与批量执行
- 多 profile / 多 marketplace
- 完整测试体系

## 5. 推荐技术路线

最推荐的方向仍然是：

### 路线 A：保留现有 UI，Python 后端接真实 Ads 能力

原因：

- 当前后端本来就是 Python
- 能最大程度保留你们现有的 Copilot UI 和审批流
- 改造成本最低

建议顺序：

1. profiles
2. campaigns
3. search terms / reports
4. budget / bid / status / negative keyword execute
5. rules / audit / persistence

### 路线 B：通过 MCP 先接工业级工具层

原因：

- 你们当前产品壳和审批流已经成型
- MCP 可以快速把真实广告数据接进来
- 适合先把项目从 mock 原型升级成真实数据 Copilot

## 6. 已搜索到的工业级 Amazon Ads MCP 项目

这轮检索后，最适合当前项目接入的，是下面两个：

### 6.1 PPC Prophet

- 仓库：<https://github.com/ppcprophet/amazon-ads-mcp>
- 定位：工业级 Amazon Advertising MCP
- 更强项：
  - campaign performance
  - search term performance
  - wasted spend
  - diagnose change
  - profile 管理
  - 部分写操作

更适合你们拿来做：

- 诊断
- 归因
- 搜索词分析
- wasted spend 检测

### 6.2 MarketplaceAdPros

- 仓库：<https://github.com/MarketplaceAdPros/amazon-ads-mcp-server>
- 定位：Amazon Ads MCP server
- 更强项：
  - Sponsored Products / Brands / Display
  - campaigns / ad groups / keywords / product ads / targeting
  - reports
  - recommendations / experiments

更适合你们拿来做：

- 广告实体读取
- 报表访问
- 后续 execute 上游

### 6.3 暂不纳入主链路的项目

不建议作为当前 Amazon Ads Copilot 的主链路接入：

- `rigwild/mcp-server-amazon`
- `Fewsats/amazon-mcp`
- `jademind/mcp-amazon-paapi`

原因是它们更偏商品搜索、PAAPI、订单，不是 Amazon Ads 投放管理。

## 7. 已完成的代码改动

为了让当前项目能更顺畅地接入工业级 Amazon Ads MCP，这次已经做了这些代码改动。

### 7.1 增强 `mcp-bridge.mjs`

已完成：

- 支持 `MCP_PROVIDER`
- 内置 provider preset：
  - `marketplaceadpros`
  - `ppcprophet`
  - `custom`
- 支持更通用的环境变量：
  - `MCP_REMOTE_URL`
  - `MCP_BEARER_TOKEN`
  - `MCP_PROFILE_ID`
  - `MCP_TOOL_LIST_CAMPAIGNS`
  - `MCP_TOOL_SEARCH_TERMS`
  - `MCP_TOOL_LIST_PROFILES`
- 保持兼容旧变量：
  - `MAP_MCP_URL`
  - `MAP_BEARER_TOKEN`
  - `MAP_PROFILE_ID`

已新增桥接能力：

- `GET /profiles`
- provider 级工具名候选
- profile 结果标准化

相关文件：

- [mcp-bridge.mjs](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/mcp-bridge.mjs:6>)
- [mcp-bridge.mjs](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/mcp-bridge.mjs:71>)
- [mcp-bridge.mjs](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/mcp-bridge.mjs:338>)

### 7.2 增强 `server.py`

已完成：

- 新增 `GET /api/profiles`
- 增加 `get_profiles_snapshot()`
- 支持优先从 MCP bridge 读取 profile，失败时回退 mock
- 把 `/api/profiles` 加入 status contracts

相关文件：

- [server.py](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/server.py:103>)
- [server.py](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/server.py:306>)
- [server.py](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/server.py:340>)

### 7.3 更新 `README.md`

已完成：

- 增加 `PPC Prophet` 的接入方式
- 增加 `MarketplaceAdPros` 的通用 MCP 变量说明
- 增加 `custom` MCP endpoint 配置示例
- 补充 `GET http://127.0.0.1:4190/profiles`
- 修正本地 API contract 文档

相关文件：

- [README.md](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/README.md:55>)
- [README.md](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/README.md:86>)
- [README.md](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/README.md:154>)

### 7.4 更新前端 connector roadmap

已完成：

- 将原本较泛化的 MCP 参考项替换为更贴近工业级 Amazon Ads 的两个项目：
  - `ppcprophet/amazon-ads-mcp`
  - `MarketplaceAdPros/amazon-ads-mcp-server`

相关文件：

- [app.js](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-agent-new/app.js:224>)

## 8. 已新增的文档文件

这次已经新增了以下文档：

- [amazon-ads-improvement-roadmap.md](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-ads-improvement-roadmap.md:1>)
- [amazon-ads-industrial-mcp-integration.md](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-ads-industrial-mcp-integration.md:1>)
- [amazon-ads-project-updates-summary.md](</C:/QSZ/各类文件/揭榜挂帅/amazon-agent-new/amazon-ads-project-updates-summary.md:1>)

其中：

- `amazon-ads-improvement-roadmap.md` 更偏产品与研发改进路线
- `amazon-ads-industrial-mcp-integration.md` 更偏工业级 MCP 接入说明
- 本文档是总整合说明

## 9. 当前项目现在具备了什么

经过这次整理和改造，项目已经从“单纯 mock 原型”往前推进了一步，具体表现为：

- 已经明确了和工业级 Amazon Ads 项目的差距
- 已经形成了改进优先级
- 已经筛出更适合当前项目的工业级 MCP
- 已经把桥接层改造成可兼容多家 Amazon Ads MCP
- 已经把 profiles 也纳入主服务 API

换句话说，现在这个项目已经不只是“讨论怎么接”，而是已经具备了 **接真实 Amazon Ads MCP 工具层** 的基础框架。

## 10. 建议的下一步

如果继续推进，最值得优先做的是这 5 件事：

1. 前端增加 profile selector，并接 `/api/profiles`
2. 前端 campaigns / search terms 正式切到“优先 MCP，失败 fallback”
3. 给 execute action 增加 provider-aware 的 tool mapping
4. 把 action schema 正式结构化
5. 选择一个 MCP provider 做第一轮真实联调

## 11. 总结

这轮修改的本质不是“多写了几份文档”，而是把项目从一个 Amazon Ads Copilot 展示原型，往一个可接工业级 Ads 工具层的真实产品框架推进了一步。

目前最关键的成果有三点：

- 已明确项目差距与路线
- 已识别并筛选工业级 Amazon Ads MCP
- 已在代码层完成第一轮桥接和 profile 接入改造

如果后续继续沿这个方向推进，下一阶段项目就可以进入“真实 provider 联调”而不是停留在 mock 演示阶段。
