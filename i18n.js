(function () {
  const storageKey = "adsCopilot.locale";
  const fallbackLocale = "en";
  const supportedLocales = ["en", "zh-CN"];
  const textSources = new WeakMap();
  const attrSources = ["title", "aria-label", "placeholder", "data-prompt"];
  let locale = supportedLocales.includes(localStorage.getItem(storageKey)) ? localStorage.getItem(storageKey) : fallbackLocale;
  let isTranslating = false;

  const zhCN = {
    "Main navigation": "主导航",
    Dashboard: "总览",
    Campaigns: "广告活动",
    Playbooks: "规则库",
    Reports: "报告",
    Settings: "设置",
    "Industrial Copilot": "工业级副驾",
    "Search ASIN, campaign, keyword": "搜索 ASIN、广告活动、关键词",
    Workspace: "工作区",
    "US · Brand Alpha": "美国 · Brand Alpha",
    "B0C-DAILY-01 · Daily Blender": "B0C-DAILY-01 · Daily Blender",
    "SP · Exact · Core Terms": "SP · 精准 · 核心词",
    "portable blender": "portable blender",
    "Operator Tasks": "运营任务",
    "Search term waste": "搜索词浪费",
    "Budget pacing": "预算进度",
    "Inventory guardrail": "库存护栏",
    "Connected Ideas": "关联思路",
    "Pacvue commerce rules": "Pacvue 商业规则",
    "Perpetua goal engine": "Perpetua 目标引擎",
    "Scale rule stacking": "Scale 规则叠加",
    "Resize workspace sidebar": "调整工作区侧栏",
    "Resize copilot panel": "调整副驾面板",
    "Copilot for Amazon Ads": "Amazon Ads 副驾",
    "Industrial advertising playbooks, adapted for our platform": "适配本平台的工业级广告规则库",
    "Open command panel": "打开命令面板",
    "Run diagnosis": "运行诊断",
    "Generate report": "生成报告",
    "Key metrics": "关键指标",
    "Workspace modules": "工作区模块",
    "Date range": "日期范围",
    "Ad sales": "广告销售额",
    Spend: "花费",
    Sales: "销售额",
    "Buy Box": "Buy Box",
    Inventory: "库存",
    "Pacing fast": "进度偏快",
    "2.9% under target": "低于目标 2.9%",
    Stable: "稳定",
    "Campaign health": "广告活动健康度",
    "Ranked by risk, profit, and automation opportunity.": "按风险、利润和自动化机会排序。",
    Campaign: "广告活动",
    Opportunity: "机会",
    "Core exact keywords": "核心精准关键词",
    "Search term harvesting": "搜索词采集",
    "Competitor defense and attack": "竞品防守与进攻",
    Scale: "扩量",
    scale: "扩量",
    Negate: "否定",
    negate: "否定",
    "Tune bid": "调整竞价",
    "tune bid": "调整竞价",
    "Copilot signals": "副驾信号",
    "Signals blend ads, inventory, profit, and retail context.": "信号融合广告、库存、利润和零售上下文。",
    "Discovery waste is rising": "探索流量浪费正在上升",
    "8 search terms drove 79 clicks with zero orders.": "8 个搜索词带来 79 次点击但 0 单。",
    "Core keyword can scale": "核心关键词可扩量",
    "CVR 15.8%, ACOS 12.3%, inventory supports 24 days.": "CVR 15.8%，ACOS 12.3%，库存可支撑 24 天。",
    "B0C-MINI-07 inventory risk": "B0C-MINI-07 库存风险",
    "Inventory guardrail needed": "需要库存护栏",
    "9 days to stockout; reduce non-brand spend first.": "预计 9 天断货，先降低非品牌花费。",
    "B0C-MINI-07 has 9 days to stockout; reduce non-brand spend first.": "B0C-MINI-07 预计 9 天断货，先降低非品牌花费。",
    "Industrial playbook library": "工业级规则库",
    "Productized from proven platform patterns: goal engines, rule stacks, stream bidding, AMC/DSP, and profit guardrails.": "由成熟平台模式产品化而来：目标引擎、规则叠加、流式竞价、AMC/DSP 和利润护栏。",
    "Productized from goal engines, rule stacks, stream bidding, AMC/DSP, and profit guardrails.": "由目标引擎、规则叠加、流式竞价、AMC/DSP 和利润护栏产品化而来。",
    "Ask Copilot to combine": "让副驾组合",
    Combine: "组合",
    "Platform inheritance map": "平台能力继承图",
    "What we inherit as product primitives.": "我们沉淀成产品原语的能力。",
    "GitHub connector roadmap": "GitHub 连接器路线图",
    "Connector roadmap": "连接器路线图",
    "Reference projects for API clients and agent connectors.": "API 客户端和智能体连接器参考项目。",
    "Pending approvals": "待审批",
    "Copilot previews every account-changing action before execution.": "副驾会在执行前预览每个会改变账户的动作。",
    "Every account-changing action is previewed before execution.": "每个会改变账户的动作都会先预览再执行。",
    "Approve all": "全部批准",
    Agent: "智能体",
    "Start a new conversation": "开始新会话",
    New: "新建",
    History: "历史",
    Context: "上下文",
    Pinned: "已固定",
    "Context: US · Brand Alpha": "上下文：美国 · Brand Alpha",
    "Model: checking": "模型：检查中",
    "Pin context": "固定上下文",
    "ACOS diagnosis": "ACOS 诊断",
    "Negative terms": "否定词",
    "Budget plan": "预算计划",
    "Ask about diagnosis, bids, negatives, budgets, reports...": "询问诊断、竞价、否词、预算、报告...",
    Send: "发送",
    "Type command, e.g. create launch playbook": "输入命令，例如创建新品启动规则",
    "Diagnose current account": "诊断当前账户",
    "Generate negative terms": "生成否定词",
    "Recalculate budget pacing": "重新计算预算进度",
    "Generate weekly report": "生成周报",
    "Agent API": "智能体 API",
    "Add metric": "添加指标",
    "Metric name": "指标名称",
    Value: "数值",
    Note: "说明",
    "e.g. Conversion rate": "例如：转化率",
    "e.g. 12.4%": "例如：12.4%",
    "Optional short note": "可选短说明",
    "Source file": "来源文件",
    "Suggest from workspace": "从工作区推荐",
    "Fill from file": "从文件填写",
    "Custom metrics are saved on this device and stay compact so the dashboard remains readable.": "自定义指标会保存在当前设备，并保持紧凑展示，避免仪表盘混乱。",
    "Metric draft filled by the assistant.": "智能体已填写指标草稿。",
    "Model call failed.": "模型调用失效。",
    "Suggested from the selected campaign conversion rate.": "已根据当前广告活动转化率推荐。",
    "Suggested from selected campaign sales divided by spend.": "已根据当前广告活动销售额/花费推荐。",
    "Suggested because inventory is used as an advertising guardrail.": "已根据库存广告护栏推荐。",
    "Suggested because Buy Box affects whether scale actions are safe.": "已根据 Buy Box 对扩量安全性的影响推荐。",
    "Choose a file first.": "请先选择文件。",
    "No usable metric found in file.": "文件中没有找到可用指标。",
    "Could not read the selected file.": "无法读取所选文件。",
    Add: "添加",
    Custom: "自定义",
    "Add a metric you track": "添加你关注的指标",
    "Remove metric": "删除指标",
    "Custom metric": "自定义指标",
    "Custom metric limit reached": "自定义指标已达上限",
    "Custom metric limit reached.": "自定义指标已达上限。",
    "Remove one to add another": "删除一个后再添加",
    "Metric name and value are required.": "请填写指标名称和数值。",
    "Metric added.": "指标已添加。",
    "Metric removed.": "指标已删除。",
    "API Endpoint": "API 端点",
    "API Token": "API Token",
    "Optional token for custom agent": "自定义智能体的可选 Token",
    "Default endpoint is the local server proxy. Keep model keys on the server, never in the browser.": "默认端点是本地服务代理。模型密钥保存在服务端，不放进浏览器。",
    Cancel: "取消",
    Save: "保存",
    "Operations Command Center": "运营指挥中心",
    "Amazon Ads industrial agent workspace": "Amazon Ads 工业级智能体工作台",
    "Campaign Operations": "广告活动运营",
    "Campaigns, search terms, and execution previews": "广告活动、搜索词和执行预览",
    "Automation Library": "自动化规则库",
    "Industrial playbooks converted into runnable rules": "把工业级打法转成可运行规则",
    "Executive Reporting": "管理层报告",
    "Explain performance, changes, and approved actions": "解释表现、变化和已批准动作",
    "System Readiness": "系统就绪度",
    "Connectors, API contracts, safety gates, and runtime health": "连接器、API 契约、安全闸和运行健康",
    "SP - Exact - Core Terms": "SP - 精准 - 核心词",
    "SP - Auto - Discovery": "SP - 自动 - 探索",
    "SD - Competitor ASIN": "SD - 竞品 ASIN",
    "SBV - Portable Blender Launch": "SBV - Portable Blender Launch",
    "Sponsored Products": "商品推广",
    "Sponsored Display": "展示型推广",
    "Sponsored Brands Video": "品牌视频推广",
    "Profit scale": "利润扩量",
    "Search-term harvest": "搜索词采集",
    Conquesting: "竞品抢占",
    "Rank push": "排名冲刺",
    "Increase budget 12% with inventory cap.": "在库存上限保护下提高预算 12%。",
    "Preview negatives and reduce bids on waste.": "预览否定词并降低浪费流量竞价。",
    "Apply placement bid cap until CVR recovers.": "在 CVR 恢复前应用广告位竞价上限。",
    "Add 15% budget during 11:00-18:00 window.": "在 11:00-18:00 时段增加 15% 预算。",
    low: "低",
    medium: "中",
    high: "高",
    Hold: "保持",
    ready: "就绪",
    Ready: "就绪",
    Approved: "已批准",
    Rejected: "已拒绝",
    Active: "激活",
    local: "本地",
    "n/a": "无",
    "Lower waste bids": "降低浪费流量竞价",
    "Reduce bids by 12% on six high-click, low-conversion targets. Estimated daily savings: $184.": "对 6 个高点击低转化目标降低 12% 竞价，预计每日节省 $184。",
    "Preview negative exact terms": "预览精准否定词",
    "Add manual juicer, bottle replacement, and six other irrelevant search terms to a negative exact preview.": "把 manual juicer、bottle replacement 和另外 6 个无关搜索词加入精准否定预览。",
    "Reallocate budget": "重新分配预算",
    "Move $600 from high-ACOS discovery into profitable exact and video campaigns after approval.": "审批后从高 ACOS 探索活动转移 $600 到盈利的精准和视频活动。",
    System: "系统",
    "Imported 6 search terms": "导入 6 个搜索词",
    "Detected discovery waste": "检测到探索浪费",
    "Needs approval": "需要审批",
    Operator: "运营者",
    "Pinned US Brand Alpha context": "已固定 US Brand Alpha 上下文",
    "Campaign optimization": "广告活动优化",
    "Unnamed campaign": "未命名广告活动",
    unknown: "未知",
    "Review imported campaign performance.": "复核导入的广告活动表现。",
    "API configuration saved.": "API 配置已保存。",
    "Context pinned for agent calls.": "已为智能体调用固定上下文。",
    "Context pin released.": "已取消固定上下文。",
    "Find wasted search terms and create a negative keyword preview.": "找出浪费搜索词并创建否定词预览。",
    "Check budget pacing and build a dayparting plan.": "检查预算进度并生成分时投放计划。",
    "Use inventory and TACOS to decide which ASINs should reduce spend.": "结合库存和 TACOS 判断哪些 ASIN 应该降低花费。",
    "Diagnose ACOS with Pacvue profit guardrails and Perpetua target ACOS logic.": "使用 Pacvue 利润护栏和 Perpetua 目标 ACOS 逻辑诊断 ACOS。",
    "Create negative keyword suggestions using Scale Insights style rules.": "使用 Scale Insights 风格规则生成否定关键词建议。",
    "Create a budget plan using Teikametrics hourly bidding and Perpetua goal logic.": "使用 Teikametrics 小时级竞价和 Perpetua 目标逻辑创建预算计划。",
    "Diagnose the current account with industrial playbooks.": "使用工业级规则诊断当前账户。",
    "Generate a negative keyword list and approval preview.": "生成否定关键词列表和审批预览。",
    "Recalculate budget pacing and dayparting.": "重新计算预算进度和分时投放。",
    "Generate a weekly executive report.": "生成周度管理层报告。",
    "Run a full account diagnosis using commerce guardrails, goal objects, search-term rules, and approval workflow.": "使用商业护栏、目标对象、搜索词规则和审批流运行完整账户诊断。",
    "Inspect campaign risk and create approval-ready optimizations for the selected campaign.": "检查广告活动风险，并为选中的广告活动创建可审批优化。",
    "Combine the playbooks into an executable Amazon Ads operating model.": "把规则库组合成可执行的 Amazon Ads 运营模型。",
    "Generate a weekly executive report with what changed, why, and next actions.": "生成周报，说明变化内容、变化原因和下一步动作。",
    "Audit the current agent setup and list what is ready for production integration.": "审计当前智能体设置，并列出可进入生产集成的部分。",
    "Runnable automation rules": "可运行自动化规则",
    "Every rule is a simulation first, then an approval, then an execution log.": "每条规则先模拟，再审批，最后写入执行日志。",
    "Build rule": "构建规则",
    "Profit guardrail": "利润护栏",
    "IF Buy Box < 90% OR inventory < 14 days THEN cap bids and stop budget increases.": "如果 Buy Box < 90% 或库存 < 14 天，则限制竞价并停止增加预算。",
    "Search-term waste": "搜索词浪费",
    "IF clicks >= 35 AND orders = 0 THEN create negative exact preview.": "如果点击 >= 35 且订单 = 0，则创建精准否定预览。",
    "Scale exact winners": "扩量精准赢家词",
    "IF ACOS < target AND CVR > 12% AND stock > 21 days THEN bid +8% with cooldown.": "如果 ACOS < 目标、CVR > 12%、库存 > 21 天，则竞价 +8% 并带冷却期。",
    Preview: "预览",
    "Weekly executive narrative": "周度管理层叙事",
    "Generated from metrics, search terms, approvals, and change logs.": "由指标、搜索词、审批和变更日志生成。",
    Generate: "生成",
    "Operation log": "操作日志",
    "Audit trail for diagnosis, approvals, and executions.": "诊断、审批和执行的审计轨迹。",
    "Connector contract": "连接器契约",
    "Local server exposes a safe agent proxy and production-shaped API boundaries.": "本地服务暴露安全的智能体代理和接近生产形态的 API 边界。",
    "API settings": "API 设置",
    "Model proxy": "模型代理",
    "Keys stay on the server. Browser sends prompt plus structured context.": "密钥保存在服务端。浏览器只发送提示词和结构化上下文。",
    "Approval gate": "审批闸",
    "preview -> approve -> execute -> log": "预览 -> 审批 -> 执行 -> 记录",
    "No account-changing action is treated as done until approved.": "没有审批前，任何账户变更动作都不会被视为已完成。",
    "Data plane": "数据层",
    "profiles, campaigns, search terms, operation logs": "配置文件、广告活动、搜索词、操作日志",
    "MCP bridge first when enabled; deterministic local mock remains the fallback.": "启用时优先使用 MCP 桥接；确定性的本地模拟作为兜底。",
    "Safety state": "安全状态",
    "Context pinned": "上下文已固定",
    "Context follows selection": "上下文跟随选择",
    "Pinned mode prevents accidental context drift during analysis.": "固定模式可防止分析期间上下文意外漂移。",
    "Search term workbench": "搜索词工作台",
    "Promote winners, reduce inefficient terms, and preview negatives.": "提升赢家词，降低低效词，并预览否定词。",
    "Preview negatives": "预览否词",
    Term: "搜索词",
    Clicks: "点击",
    Orders: "订单",
    Action: "动作",
    "No matching search terms.": "没有匹配的搜索词。",
    "No pending actions": "没有待处理动作",
    "Copilot-generated bid, negative, budget, or campaign actions appear here for approval.": "副驾生成的竞价、否词、预算或广告活动动作会在这里等待审批。",
    Reject: "拒绝",
    Approve: "批准",
    "Use playbook": "使用规则",
    Simulate: "模拟",
    "Python Amazon Ads API client reference.": "Python Amazon Ads API 客户端参考。",
    "TypeScript Amazon Ads API SDK reference.": "TypeScript Amazon Ads API SDK 参考。",
    "MCP tools for profiles, performance, search terms, wasted spend, and write previews.": "用于配置文件、表现、搜索词、浪费花费和写入预览的 MCP 工具。",
    "Amazon Ads MCP connector for entities, reports, recommendations, and experiments.": "用于实体、报告、建议和实验的 Amazon Ads MCP 连接器。",
    "Commerce-aware automation": "商业感知自动化",
    "Inventory, Buy Box, margin, and retail signals control ad actions.": "库存、Buy Box、利润率和零售信号共同控制广告动作。",
    "Pause or cap spend when Buy Box, stock, or margin breaks the rule.": "当 Buy Box、库存或利润率破坏规则时，暂停或限制花费。",
    "Runnable rule": "可运行规则",
    "Goal-based ad engine": "基于目标的广告引擎",
    "Operator sets target ACOS and daily budget; engine manages structure.": "运营者设置目标 ACOS 和日预算，引擎管理结构。",
    "Create goal objects for launch, rank push, defense, harvest, and profit.": "为启动、排名冲刺、防守、采集和利润创建目标对象。",
    "Goal template": "目标模板",
    "Hourly bidding loop": "小时级竞价循环",
    "Marketing Stream data feeds frequent bid decisions.": "Marketing Stream 数据驱动高频竞价决策。",
    "Use hourly windows, bid cooldown, and net-profit constraints.": "使用小时窗口、竞价冷却和净利润约束。",
    Simulation: "模拟",
    "What-changed diagnostics": "变化归因诊断",
    "Change attribution explains metric movement for operators.": "变化归因向运营者解释指标波动。",
    "Log every metric delta, rule run, recommendation, and approval.": "记录每个指标变化、规则运行、建议和审批。",
    Explainable: "可解释",
    "Rule stacking engine": "规则叠加引擎",
    "Custom rules stack by ACOS, clicks, sales, and dayparting.": "按 ACOS、点击、销售额和分时投放叠加自定义规则。",
    "Composable rule builder with simulation, cooldown, and rollback.": "带模拟、冷却和回滚的可组合规则构建器。",
    Composable: "可组合",
    "Seller-friendly automation": "卖家友好的自动化",
    "Keyword discovery, campaign templates, and guided controls.": "关键词发现、广告活动模板和引导式控制。",
    "Package expert flows for launches, defense, cleanup, and harvest.": "打包启动、防守、清理和采集的专家流程。",
    "Operator flow": "运营流程",
    "Goal objects": "目标对象",
    "target ACOS, budget, objective, lifecycle state": "目标 ACOS、预算、目标、生命周期状态",
    "Profit guardrails": "利润护栏",
    "margin, inventory, Buy Box, net revenue": "利润率、库存、Buy Box、净收入",
    "Rule engine": "规则引擎",
    "conditions, actions, cooldown, preview, rollback": "条件、动作、冷却、预览、回滚",
    "Search term harvesting": "搜索词采集",
    "promote winners, negate waste, isolate exact terms": "提升赢家词、否定浪费词、隔离精准词",
    Diagnostics: "诊断",
    "what changed, why it changed, who approved it": "变化了什么、为什么变化、谁审批",
    "Full funnel": "全漏斗",
    "Sponsored Ads now; Stream, AMC, and DSP later": "先做 Sponsored Ads；后续接入 Stream、AMC 和 DSP",
    "Scale exact bid +10%": "精准竞价 +10%",
    "Keep and harvest variants": "保留并采集变体",
    "Hold bid, monitor CVR": "保持竞价并监控 CVR",
    "Reduce bid -25%": "竞价降低 25%",
    "Negative exact preview": "精准否定预览",
    "Negative phrase preview": "词组否定预览",
    "Preview negative search terms": "预览否定搜索词",
    "Add manual juicer and bottle replacement to a reviewable negative list before writing to Amazon Ads.": "写入 Amazon Ads 前，把 manual juicer 和 bottle replacement 加入可复核的否定列表。",
    "Create stacked automation rule": "创建叠加自动化规则",
    "Simulate search-term waste + inventory guardrail + bid cooldown before activation.": "启用前模拟搜索词浪费 + 库存护栏 + 竞价冷却。",
    "Simulation completed with preview-only output. Review before enabling execution.": "模拟已完成，仅生成预览输出。启用执行前请复核。",
    "Create account diagnosis": "创建账户诊断",
    "Summarize ACOS, search-term waste, pacing, inventory risk, and approval-ready actions.": "总结 ACOS、搜索词浪费、进度、库存风险和可审批动作。",
    "Preview negative keyword changes": "预览否定关键词变更",
    "Preview budget reallocation": "预览预算重新分配",
    "Move budget from inefficient discovery into exact and video winners with inventory guardrails.": "在库存护栏保护下，把低效探索预算转移到精准和视频赢家活动。",
    "Preview keyword bid changes": "预览关键词竞价变更",
    "Scale portable blender and smoothie blender, reduce usb blender, and keep all changes in preview.": "扩量 portable blender 和 smoothie blender，降低 usb blender，所有变更保持预览状态。",
    "Drag to resize module. Double-click to reset.": "拖动调整模块大小。双击重置。",
    "Resize module": "调整模块大小",
    "Analyzing live workspace state, campaign risk, search terms, rule stack, and approvals...": "正在分析实时工作区状态、广告活动风险、搜索词、规则栈和审批...",
    "MiniMax key is loaded on the server.": "MiniMax 密钥已在服务端加载。",
    "No model key is loaded. The local deterministic agent is active.": "未加载模型密钥。本地确定性智能体已启用。",
    "Static mode": "静态模式",
    "Local agent: ready": "本地智能体：就绪",
    "MiniMax: enabled": "MiniMax：已启用",
    "Model status": "模型状态",
    "agent endpoint unavailable": "智能体端点不可用",
    "Showing deterministic local workspace answer.": "正在显示确定性的本地工作区回答。",
    "Performance:": "表现：",
    "What changed:": "变化：",
    "Risk:": "风险：",
    "Approved actions:": "已批准动作：",
    "Generated action preview": "生成的动作预览",
    "Review this generated change before execution.": "执行前请复核这项生成的变更。",
    "Preview queued for approval.": "预览已加入审批队列。",
    "Action approved and logged.": "动作已批准并记录。",
    "Action rejected.": "动作已拒绝。",
    "New conversation started.": "新会话已开始。",
    "New conversation": "新会话",
    "Workspace loaded. Ask about diagnosis, bids, negatives, budgets, reports, or click any module to generate approval-ready actions.": "工作区已加载。你可以询问诊断、竞价、否词、预算、报告，或点击任意模块生成可审批动作。",
    "No previous conversations.": "没有历史会话。",
    "No answer yet": "还没有回答",
    "Switch to Chinese": "切换为中文",
    "Switch to English": "切换为英文",
    Chinese: "中文",
    English: "英文"
  };

  function translate(value) {
    if (value == null) return value;
    const text = String(value);
    if (locale === fallbackLocale) return text;
    if (zhCN[text]) return zhCN[text];

    const rules = [
      [/^Pacing (.+)$/u, (_, value) => `进度 ${value}`],
      [/^Local agent: ready(.+)$/u, (_, value) => `本地智能体：就绪${value}`],
      [/^MiniMax: enabled(.+)$/u, (_, value) => `MiniMax：已启用${value}`],
      [/^(.+) risk$/u, (_, value) => `${translate(value)}风险`],
      [/^(.+) days$/u, (_, value) => `${value} 天`],
      [/^Preview (.+) action$/u, (_, value) => `预览${translate(value)}动作`],
      [/^(.+) action$/u, (_, value) => `${translate(value)}动作`],
      [/^Context switched to (.+)\.$/u, (_, value) => `上下文已切换为 ${translate(value)}。`],
      [/^Date range switched to (.+)\.$/u, (_, value) => `日期范围已切换为 ${value}。`],
      [/^(.+) opened\.$/u, (_, value) => `已打开${translate(value)}。`],
      [/^(\d+) actions approved and logged\.$/u, (_, value) => `${value} 个动作已批准并记录。`],
      [/^Queued: (.+)$/u, (_, value) => `已加入队列：${translate(value)}`],
      [/^Answered: (.+)$/u, (_, value) => `已回答：${value}`],
      [/^Fallback answer: (.+)$/u, (_, value) => `兜底回答：${value}`],
      [/^Approved: (.+)$/u, (_, value) => `已批准：${translate(value)}`],
      [/^Rejected: (.+)$/u, (_, value) => `已拒绝：${translate(value)}`],
      [/^Approved preview: (.+)$/u, (_, value) => `已批准预览：${translate(value)}`],
      [/^Assistant found "(.+)" in the uploaded file\.$/u, (_, value) => `智能体在上传文件中找到了“${value}”。`],
      [/^Assistant found "(.+)" in the uploaded JSON\.$/u, (_, value) => `智能体在上传 JSON 中找到了“${value}”。`],
      [/^Imported from (.+)$/u, (_, value) => `导入自 ${value}`],
      [/^(.+) conversion rate$/u, (_, value) => `${translate(value)} 转化率`],
      [/^(.+) return on ad spend$/u, (_, value) => `${translate(value)} 广告支出回报`],
      [/^(.+) stock guardrail$/u, (_, value) => `${translate(value)} 库存护栏`],
      [/^(.+) retail readiness$/u, (_, value) => `${translate(value)} 零售就绪度`],
      [/^Selected campaign: (.+), ACOS (.+), spend (.+)\.$/u, (_, name, acos, spend) => `选中的广告活动：${translate(name)}，ACOS ${acos}，花费 ${spend}。`],
      [/^Recommended action: (.+)$/u, (_, value) => `建议动作：${translate(value)}`],
      [/^(\d+) turn(s?)$/u, (_, value) => `${value} 轮`],
      [/^stock (\d+)d$/u, (_, value) => `库存 ${value} 天`],
      [/^(.+) · (.+)$/u, (_, left, right) => `${translate(left)} · ${translate(right)}`]
    ];

    for (const [pattern, replacer] of rules) {
      if (pattern.test(text)) return text.replace(pattern, replacer);
    }

    return text;
  }

  function originalText(node) {
    if (!textSources.has(node)) textSources.set(node, node.nodeValue);
    return textSources.get(node);
  }

  function originalAttr(node, attr) {
    const key = `i18nSource${attr.replace(/[^a-z]/gi, "")}`;
    if (!node.dataset[key]) node.dataset[key] = node.getAttribute(attr) || "";
    return node.dataset[key];
  }

  function translateTextNode(node) {
    if (node.parentElement?.closest("#languageToggle")) return;
    const source = originalText(node);
    const trimmed = source.trim();
    if (!trimmed) return;
    const next = locale === fallbackLocale ? source : source.replace(trimmed, translate(trimmed));
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  function translateAttributes(node) {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.closest?.("#languageToggle")) return;
    attrSources.forEach((attr) => {
      if (!node.hasAttribute(attr)) return;
      const nextValue = locale === fallbackLocale ? originalAttr(node, attr) : translate(originalAttr(node, attr));
      if (node.getAttribute(attr) !== nextValue) node.setAttribute(attr, nextValue);
    });
  }

  function shouldSkip(node) {
    return node.nodeType === Node.ELEMENT_NODE && ["SCRIPT", "STYLE", "NOSCRIPT"].includes(node.tagName);
  }

  function translateTree(root = document.body) {
    if (!root || isTranslating) return;
    isTranslating = true;
    try {
      if (root.nodeType === Node.TEXT_NODE) {
        translateTextNode(root);
        return;
      }
      if (shouldSkip(root)) return;
      translateAttributes(root);

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
        acceptNode(node) {
          if (shouldSkip(node)) return NodeFilter.FILTER_REJECT;
          if (node.nodeType === Node.TEXT_NODE && !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.nodeType === Node.TEXT_NODE) translateTextNode(node);
        else translateAttributes(node);
      }
      updateLanguageButton();
    } finally {
      isTranslating = false;
    }
  }

  function updateLanguageButton() {
    const button = document.querySelector("#languageToggle");
    if (!button) return;
    const flag = button.querySelector(".language-flag");
    const label = button.querySelector(".language-label");
    const nextIsChinese = locale === fallbackLocale;
    const title = nextIsChinese ? "Switch to Chinese" : "Switch to English";
    if (button.title !== title) button.title = title;
    if (button.getAttribute("aria-label") !== title) button.setAttribute("aria-label", title);
    if (flag && flag.textContent !== (nextIsChinese ? "🇨🇳" : "🇺🇸")) flag.textContent = nextIsChinese ? "🇨🇳" : "🇺🇸";
    if (label && label.textContent !== (nextIsChinese ? "中文" : "EN")) label.textContent = nextIsChinese ? "中文" : "EN";
  }

  function setLocale(nextLocale) {
    locale = supportedLocales.includes(nextLocale) ? nextLocale : fallbackLocale;
    localStorage.setItem(storageKey, locale);
    document.documentElement.lang = locale;
    translateTree(document.body);
  }

  function toggleLocale() {
    setLocale(locale === fallbackLocale ? "zh-CN" : fallbackLocale);
  }

  function observe() {
    const observer = new MutationObserver((records) => {
      if (isTranslating) return;
      records.forEach((record) => {
        record.addedNodes.forEach((node) => translateTree(node));
        if (record.type === "attributes") translateTree(record.target);
      });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: attrSources
    });
  }

  window.AppI18n = {
    getLocale: () => locale,
    setLocale,
    toggleLocale,
    translate,
    translateTree,
    isChinese: () => locale === "zh-CN"
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.lang = locale;
    updateLanguageButton();
    translateTree(document.body);
    observe();
  });
})();
