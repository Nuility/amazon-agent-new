# Amazon Ads 项目可改进点清单

生成时间：2026-05-21

## 1. 当前项目定位

当前项目 `amazon-agent-new` 更接近一个 **Amazon Ads Copilot 原型**，已经具备以下优势：

- 有完整的前端工作台和操作台形态
- 有 Copilot 对话入口
- 有 `preview -> approve -> execute -> log` 的安全流程
- 有 MCP bridge 预留，说明架构上已经考虑未来接入真实广告数据

但它距离“接近真实亚马逊广告投放系统”还有明显差距，主要原因不是 UI 不够，而是 **真实数据接入、可执行投放实体、分析闭环、工程化能力** 还不完整。

## 2. 核心改进方向

### 2.1 接入真实 Amazon Ads 数据

这是最优先的改进项。

当前问题：

- `server.py` 中 campaign 和 search term 主要还是本地 mock 数据
- 前端 `app.js` 也维护了一套本地 campaigns / searchTerms
- 当前系统还没有完整的 Amazon Ads OAuth、profile、marketplace、token refresh 流程

建议改进：

- 接入真实 Amazon Ads 认证流程
- 支持 profile 选择与切换
- 支持 marketplace / region 配置
- 支持 access token 刷新和凭证失效处理
- 优先打通只读链路：`profiles -> campaigns -> search terms -> reports`

目标效果：

- 系统不再主要依赖 mock 数据
- Copilot 的判断基于真实账户状态
- 后续所有优化动作都能建立在真实数据之上

### 2.2 建立统一的后端数据源

当前问题：

- 前端和后端各维护一套 campaign / search term 示例数据
- 数据真相不唯一，容易导致 UI 表现与服务端逻辑不一致

建议改进：

- 前端不再内置 campaigns / searchTerms 作为主数据源
- 所有核心广告数据统一从后端 API 获取
- 后端负责 mock / MCP / Amazon Ads SDK 三类来源的切换
- 响应结构统一，避免前端感知底层来源差异

目标效果：

- 数据来源清晰
- 降低联调复杂度
- 为未来切换真实数据源提供稳定接口层

### 2.3 补齐真实广告投放实体模型

当前问题：

- 当前更多聚焦 campaign 和 search term 视角
- 缺少生产级广告系统常见实体

建议补齐的实体：

- profiles
- portfolios
- campaigns
- ad groups
- keywords
- negative keywords
- product targeting
- negative targeting
- product ads
- budget rules
- report jobs / report results

目标效果：

- 系统从“诊断 demo”升级为“可管理投放对象的工具”
- Copilot 可以输出更细粒度、可执行的动作

### 2.4 建立标准化 Action Schema

当前问题：

- 现在已经有 preview / approve / execute 流程
- 但动作结构还不够标准化，很多 action 更偏 UI 演示

建议改进：

- 统一定义 action schema，例如：
  - `actionType`
  - `targetType`
  - `targetId`
  - `before`
  - `after`
  - `reason`
  - `riskLevel`
  - `previewOnly`
  - `approvalStatus`
  - `executionResult`
- 让 preview 和 execute 共用同一套动作结构
- 支持 action 的 diff 展示、审批、审计、回滚

优先支持的动作类型：

- 修改 campaign budget
- 修改 campaign status
- 修改 keyword bid
- 修改 keyword status
- 新增 negative keyword
- 新增 negative targeting

目标效果：

- 从“建议文本”升级为“结构化可执行动作”
- 后续更容易接入审批、回滚、审计和批量执行

### 2.5 补齐分析与诊断闭环

当前问题：

- 现在能给出建议，但缺少持续分析闭环
- 报表、变化诊断、周期对比能力还不够完整

建议优先补齐的分析能力：

- campaign performance
- search term performance
- wasted spend detection
- period-over-period 对比
- ACOS / ROAS / CVR 波动归因
- bid / budget 变更影响解释
- high-click zero-order term 检测
- low-inventory guardrail 检测

目标效果：

- Copilot 不只是“会说建议”
- 而是能回答“发生了什么、为什么、应该怎么改”

### 2.6 让执行链路真正可落地

当前问题：

- 当前 execute 仍偏向日志记录或桥接调用演示
- 还没有形成生产级 mutation 执行层

建议改进：

- 将 execute 映射到真实 Amazon Ads API 或 MCP 工具
- 为每类动作加参数校验
- 增加幂等控制，避免重复执行
- 增加失败重试与错误分类
- 支持执行前二次确认
- 支持执行后结果回写和状态同步

目标效果：

- 审批通过后可以真正修改广告账户
- 执行行为可追踪、可复盘、可纠错

### 2.7 强化规则引擎与自动化

当前问题：

- 现在已经有 playbook 和 rule 的产品表达
- 但规则更多是展示层概念，还未形成完整引擎

建议改进：

- 定义规则条件、动作、冷却时间、优先级、适用范围
- 支持规则模拟运行
- 支持人工审批后启用
- 支持规则执行日志
- 支持规则回滚
- 支持按 profile / marketplace / campaign type 过滤

建议优先落地的规则：

- 高点击零订单自动否词预览
- ACOS 超阈值自动降价预览
- 低 ACOS 且库存安全的加预算预览
- Buy Box / 库存异常时阻止放量

目标效果：

- 从单次 Copilot 问答升级为持续运营系统
- 更贴近真实投放平台的自动化能力

### 2.8 引入持久化和审计能力

当前问题：

- operation logs 目前偏临时内存数据
- 没有完整的审批历史、执行历史、动作状态沉淀

建议改进：

- 接入数据库保存：
  - profile 信息
  - 缓存后的报表快照
  - action 记录
  - approval 记录
  - execution 记录
  - rule 运行记录
- 建立审计字段：
  - createdBy
  - approvedBy
  - executedBy
  - createdAt
  - approvedAt
  - executedAt

目标效果：

- 系统可审计
- 便于追查“谁在什么时候改了什么”
- 为企业化使用打基础

### 2.9 增强稳定性与工程化能力

当前问题：

- 当前更适合原型验证
- 缺少生产化系统常见的稳定性保障

建议改进：

- 增加配置管理
- 增加结构化日志
- 增加异常分类与告警
- 增加 API 超时控制
- 增加 rate limit / retry / backoff 处理
- 增加单元测试和接口测试
- 增加 mock 数据与真实数据模式切换测试

目标效果：

- 系统更稳定
- 便于持续迭代
- 降低接入真实广告账户后的风险

### 2.10 提升 Copilot 的上下文质量

当前问题：

- 当前上下文已经有 campaign、search term、playbook、logs
- 但缺少更真实的业务上下文

建议补充的上下文：

- profile 信息
- marketplace 信息
- 产品库存信息
- Buy Box 信息
- 利润 / 毛利约束
- 目标 ACOS / TACOS
- 历史变更记录
- 当前启用中的规则

目标效果：

- Copilot 输出更像真实投手助手
- 建议不再只基于广告表现，而是结合零售约束

## 3. 建议优先级

### P0：必须先做

- 打通真实认证和 profile 体系
- 打通真实 campaign / search term / report 读取
- 建立统一后端数据源
- 定义标准化 action schema

### P1：做完后项目会明显升级

- 接入真实写操作：budget / status / bid / negative keyword
- 建立执行结果回写和审计日志
- 完成基础分析闭环：wasted spend、波动归因、周期对比
- 建立最小数据库持久化

### P2：决定项目是否能接近成熟产品

- 规则引擎
- 回滚机制
- 批量审批与批量执行
- 多 profile / 多 marketplace 管理
- 完整测试体系

## 4. 推荐技术路线

结合当前项目现状，最推荐的路线是：

### 路线 A：保留现有 UI，Python 后端直接接 Amazon Ads Python SDK

推荐原因：

- 现有后端本身就是 Python
- 改造成本相对最低
- 可以最大程度保留当前 Copilot UI 和审批流

建议接入顺序：

1. `profiles`
2. `campaigns`
3. `search terms / reports`
4. `budget / bid / status / negative keyword execute`
5. `rules / audit / persistence`

### 路线 B：继续增强 MCP Bridge，作为真实数据接入层

适合场景：

- 想保持更强的 Agent / MCP 兼容性
- 想接多种外部 MCP 工具
- 想减少自己维护底层 Ads API 细节

注意点：

- MCP 更适合作为工具接入层
- 不建议让前端产品逻辑过度依赖外部 MCP 工具结构
- 最好仍保留一层自己的后端领域模型

## 5. 最小可执行改造计划

如果只做一版最小可执行升级，建议按下面顺序推进：

### 第一阶段：从原型变成真实读数据产品

- 接入 Amazon Ads 认证
- 打通 profile 查询
- 打通 campaign 列表
- 打通 search term / report 查询
- 去掉前端主流程对本地 mock 数据的依赖

### 第二阶段：从只读助手变成可审批执行助手

- 统一 action schema
- 打通 budget / bid / status / negative keyword 的 preview 和 execute
- 建立执行日志和审批记录

### 第三阶段：从执行助手变成优化系统

- 做 wasted spend 检测
- 做 search term harvesting
- 做波动归因
- 做 rule simulation
- 做基础自动化

## 6. 总结

这个项目最值得保留的，不是 mock 数据层，而是下面三件事：

- Copilot 产品形态
- 审批式安全流程
- 工业化投放 playbook 表达方式

真正需要补的，是把这套外壳接到真实 Amazon Ads 能力上，并且逐步建立：

- 真实数据层
- 真实执行层
- 真实分析层
- 真实审计层

如果这些补齐，这个项目就会从“仿亚马逊广告投放的演示原型”，升级成“有机会真实服务投手的 Amazon Ads Copilot”。
