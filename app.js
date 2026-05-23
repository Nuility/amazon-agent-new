const fmtCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const fmtPercent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const sectionCopy = {
  dashboard: {
    eyebrow: "Operations Command Center",
    title: "Amazon Ads industrial agent workspace",
    prompt: "Run a full account diagnosis using commerce guardrails, goal objects, search-term rules, and approval workflow.",
  },
  campaigns: {
    eyebrow: "Campaign Operations",
    title: "Campaigns, search terms, and execution previews",
    prompt: "Inspect campaign risk and create approval-ready optimizations for the selected campaign.",
  },
  playbooks: {
    eyebrow: "Automation Library",
    title: "Industrial playbooks converted into runnable rules",
    prompt: "Combine the playbooks into an executable Amazon Ads operating model.",
  },
  reports: {
    eyebrow: "Executive Reporting",
    title: "Explain performance, changes, and approved actions",
    prompt: "Generate a weekly executive report with what changed, why, and next actions.",
  },
  settings: {
    eyebrow: "System Readiness",
    title: "Connectors, API contracts, safety gates, and runtime health",
    prompt: "Audit the current agent setup and list what is ready for production integration.",
  },
};

const ranges = {
  "7D": {
    adSales: 128430,
    spend: 21905,
    acos: 0.171,
    tacos: 0.086,
    roas: 5.86,
    delta: "+18.4%",
    pacing: "118%",
  },
  "14D": {
    adSales: 239870,
    spend: 41420,
    acos: 0.173,
    tacos: 0.091,
    roas: 5.79,
    delta: "+12.8%",
    pacing: "108%",
  },
  "30D": {
    adSales: 498200,
    spend: 90340,
    acos: 0.181,
    tacos: 0.094,
    roas: 5.51,
    delta: "+9.6%",
    pacing: "102%",
  },
};

let campaigns = [
  {
    id: "sp-exact-core",
    name: "SP - Exact - Core Terms",
    type: "Sponsored Products",
    objective: "Profit scale",
    spend: { "7D": 4920, "14D": 9360, "30D": 20410 },
    sales: { "7D": 36716, "14D": 67190, "30D": 142800 },
    acos: 0.134,
    tacos: 0.061,
    cvr: 0.158,
    inventoryDays: 24,
    buyBox: 0.96,
    opportunity: "Scale",
    risk: "low",
    nextAction: "Increase budget 12% with inventory cap.",
  },
  {
    id: "sp-auto-discovery",
    name: "SP - Auto - Discovery",
    type: "Sponsored Products",
    objective: "Search-term harvest",
    spend: { "7D": 3140, "14D": 6840, "30D": 16220 },
    sales: { "7D": 9874, "14D": 20920, "30D": 52830 },
    acos: 0.318,
    tacos: 0.122,
    cvr: 0.052,
    inventoryDays: 19,
    buyBox: 0.91,
    opportunity: "Negate",
    risk: "high",
    nextAction: "Preview negatives and reduce bids on waste.",
  },
  {
    id: "sd-competitor-asin",
    name: "SD - Competitor ASIN",
    type: "Sponsored Display",
    objective: "Conquesting",
    spend: { "7D": 2430, "14D": 5110, "30D": 11890 },
    sales: { "7D": 10995, "14D": 22980, "30D": 53780 },
    acos: 0.221,
    tacos: 0.104,
    cvr: 0.087,
    inventoryDays: 13,
    buyBox: 0.89,
    opportunity: "Tune bid",
    risk: "medium",
    nextAction: "Apply placement bid cap until CVR recovers.",
  },
  {
    id: "sb-video-launch",
    name: "SBV - Portable Blender Launch",
    type: "Sponsored Brands Video",
    objective: "Rank push",
    spend: { "7D": 2710, "14D": 5030, "30D": 10410 },
    sales: { "7D": 20520, "14D": 39130, "30D": 77640 },
    acos: 0.132,
    tacos: 0.073,
    cvr: 0.124,
    inventoryDays: 31,
    buyBox: 0.98,
    opportunity: "Scale",
    risk: "low",
    nextAction: "Add 15% budget during 11:00-18:00 window.",
  },
];

const searchTerms = [
  { term: "portable blender", campaignId: "sp-exact-core", clicks: 182, orders: 29, spend: 426, sales: 3460, acos: 0.123, action: "Scale exact bid +10%" },
  { term: "smoothie blender", campaignId: "sp-exact-core", clicks: 121, orders: 17, spend: 312, sales: 1840, acos: 0.17, action: "Keep and harvest variants" },
  { term: "mini blender", campaignId: "sp-auto-discovery", clicks: 96, orders: 11, spend: 238, sales: 1020, acos: 0.233, action: "Hold bid, monitor CVR" },
  { term: "usb blender", campaignId: "sp-auto-discovery", clicks: 74, orders: 3, spend: 191, sales: 210, acos: 0.91, action: "Reduce bid -25%" },
  { term: "manual juicer", campaignId: "sp-auto-discovery", clicks: 45, orders: 0, spend: 88, sales: 0, acos: null, action: "Negative exact preview" },
  { term: "bottle replacement", campaignId: "sd-competitor-asin", clicks: 34, orders: 0, spend: 71, sales: 0, acos: null, action: "Negative phrase preview" },
];

const playbooks = [
  {
    source: "Pacvue",
    title: "Commerce-aware automation",
    inherits: "Inventory, Buy Box, margin, and retail signals control ad actions.",
    build: "Pause or cap spend when Buy Box, stock, or margin breaks the rule.",
    prompt: "Use Pacvue-style commerce guardrails to protect margin and inventory while optimizing Amazon Ads.",
    status: "Runnable rule",
  },
  {
    source: "Perpetua",
    title: "Goal-based ad engine",
    inherits: "Operator sets target ACOS and daily budget; engine manages structure.",
    build: "Create goal objects for launch, rank push, defense, harvest, and profit.",
    prompt: "Use Perpetua-style target ACOS goals to create a campaign optimization plan.",
    status: "Goal template",
  },
  {
    source: "Teikametrics",
    title: "Hourly bidding loop",
    inherits: "Marketing Stream data feeds frequent bid decisions.",
    build: "Use hourly windows, bid cooldown, and net-profit constraints.",
    prompt: "Use Teikametrics-style hourly bidding logic to adjust bids while protecting ACOS.",
    status: "Simulation",
  },
  {
    source: "Intentwise",
    title: "What-changed diagnostics",
    inherits: "Change attribution explains metric movement for operators.",
    build: "Log every metric delta, rule run, recommendation, and approval.",
    prompt: "Use Intentwise-style diagnostics to explain what changed in this account.",
    status: "Explainable",
  },
  {
    source: "Scale Insights",
    title: "Rule stacking engine",
    inherits: "Custom rules stack by ACOS, clicks, sales, and dayparting.",
    build: "Composable rule builder with simulation, cooldown, and rollback.",
    prompt: "Use Scale Insights-style rule stacking to create a negative keyword and bid rule set.",
    status: "Composable",
  },
  {
    source: "Sellozo / Adbrew / Helium 10",
    title: "Seller-friendly automation",
    inherits: "Keyword discovery, campaign templates, and guided controls.",
    build: "Package expert flows for launches, defense, cleanup, and harvest.",
    prompt: "Create a seller-friendly Amazon PPC automation plan for a non-expert operator.",
    status: "Operator flow",
  },
];

const sourceMatrix = [
  ["Goal objects", "Perpetua", "target ACOS, budget, objective, lifecycle state"],
  ["Profit guardrails", "Pacvue / Teikametrics", "margin, inventory, Buy Box, net revenue"],
  ["Rule engine", "Scale Insights / Adbrew", "conditions, actions, cooldown, preview, rollback"],
  ["Search term harvesting", "Sellozo / Helium 10", "promote winners, negate waste, isolate exact terms"],
  ["Diagnostics", "Intentwise", "what changed, why it changed, who approved it"],
  ["Full funnel", "Pacvue / Teikametrics", "Sponsored Ads now; Stream, AMC, and DSP later"],
];

const githubRefs = [
  {
    name: "python-amazon-ad-api",
    url: "https://github.com/denisneuf/python-amazon-ad-api",
    use: "Python Amazon Ads API client reference.",
  },
  {
    name: "amazon-ads-api",
    url: "https://github.com/whitebox-co/amazon-ads-api",
    use: "TypeScript Amazon Ads API SDK reference.",
  },
  {
    name: "amazon-ads-mcp",
    url: "https://github.com/ppcprophet/amazon-ads-mcp",
    use: "MCP tools for profiles, performance, search terms, wasted spend, and write previews.",
  },
  {
    name: "amazon-ads-mcp-server",
    url: "https://github.com/MarketplaceAdPros/amazon-ads-mcp-server",
    use: "Amazon Ads MCP connector for entities, reports, recommendations, and experiments.",
  },
];

const chatStorageKeys = {
  sessions: "adsCopilot.chatSessions",
  activeId: "adsCopilot.activeChatSessionId",
};

const customMetricStorageKey = "adsCopilot.customMetrics";
const maxCustomMetrics = 8;

const state = {
  section: "dashboard",
  range: "7D",
  context: "US Brand Alpha",
  selectedCampaignId: "sp-exact-core",
  query: "",
  pinned: false,
  apiEndpoint: localStorage.getItem("adsCopilot.apiEndpoint") || "/api/chat",
  apiToken: localStorage.getItem("adsCopilot.apiToken") || "",
  conversations: readStoredJson(chatStorageKeys.sessions, []),
  activeConversationId: localStorage.getItem(chatStorageKeys.activeId) || "",
  customMetrics: normalizeCustomMetrics(readStoredJson(customMetricStorageKey, [])),
  actions: [
    createAction("Lower waste bids", "Reduce bids by 12% on six high-click, low-conversion targets. Estimated daily savings: $184.", "BID_UPDATE", "sp-auto-discovery"),
    createAction("Preview negative exact terms", "Add manual juicer, bottle replacement, and six other irrelevant search terms to a negative exact preview.", "NEGATIVE_KEYWORD_PREVIEW", "sp-auto-discovery"),
    createAction("Reallocate budget", "Move $600 from high-ACOS discovery into profitable exact and video campaigns after approval.", "BUDGET_REALLOCATION_PREVIEW", "sp-exact-core"),
  ],
  logs: [
    { time: "09:12", actor: "System", event: "Imported 6 search terms", result: "Ready" },
    { time: "09:18", actor: "Agent", event: "Detected discovery waste", result: "Needs approval" },
    { time: "09:23", actor: "Operator", event: "Pinned US Brand Alpha context", result: "Active" },
  ],
};

const els = {
  messages: document.querySelector("#messages"),
  chatHistoryList: document.querySelector("#chatHistoryList"),
  historyToggle: document.querySelector("#historyToggle"),
  historyPopover: document.querySelector("#historyPopover"),
  composer: document.querySelector("#composer"),
  promptInput: document.querySelector("#promptInput"),
  contextLabel: document.querySelector("#contextLabel"),
  modelStatus: document.querySelector("#modelStatus"),
  commandDialog: document.querySelector("#commandDialog"),
  commandInput: document.querySelector("#commandInput"),
  apiDialog: document.querySelector("#apiDialog"),
  apiEndpoint: document.querySelector("#apiEndpoint"),
  apiToken: document.querySelector("#apiToken"),
  metricDialog: document.querySelector("#metricDialog"),
  metricName: document.querySelector("#metricName"),
  metricValue: document.querySelector("#metricValue"),
  metricNote: document.querySelector("#metricNote"),
  metricFile: document.querySelector("#metricFile"),
  metricHelperText: document.querySelector("#metricHelperText"),
  topbar: document.querySelector(".topbar"),
  metricGrid: document.querySelector(".metric-grid"),
  board: document.querySelector(".module-board"),
  globalSearch: document.querySelector("#globalSearch"),
};

const layoutStorageKeys = {
  shell: "adsCopilot.shellLayout",
  panels: "adsCopilot.panelLayout",
};

const layoutPrefs = {
  shell: readStoredJson(layoutStorageKeys.shell, {}),
  panels: readStoredJson(layoutStorageKeys.panels, {}),
};

function init() {
  ensureActiveConversation();
  renderMessagesFromActiveConversation();
  renderConversationHistory();
  renderApp();
  initResizableShell();
  loadServerData();
  refreshModelStatus();
  if (getActiveConversation().messages.length) {
    wireEvents();
    return;
  }
  addMessage(
    "assistant",
    "工业级工作台已加载：左侧导航、日期切换、搜索、审批、报告和设置都是真实状态。你可以直接点击任一模块让我生成可审批动作。"
  );
  wireEvents();
}

async function loadServerData() {
  try {
    const response = await fetch("/api/campaigns");
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data.campaigns) || !data.campaigns.length) return;

    campaigns = data.campaigns.map(normalizeServerCampaign);
    state.selectedCampaignId = campaigns[0].id;
    renderApp();
    logEvent("System", `Loaded ${campaigns.length} campaigns from ${data.source || "server"}`, "Ready");
  } catch {
    // Static mock data remains available when the local server is not running.
  }
}

function normalizeServerCampaign(item) {
  const spend = Number(item.spend || 0);
  const sales = Number(item.sales || 0);
  return {
    id: item.id || slugify(item.name || "campaign"),
    name: item.name || "Unnamed campaign",
    type: item.type || "Sponsored Products",
    objective: item.objective || "Campaign optimization",
    status: item.status || "unknown",
    spend: item.spend && typeof item.spend === "object" ? item.spend : { "7D": spend, "14D": spend, "30D": spend },
    sales: item.sales && typeof item.sales === "object" ? item.sales : { "7D": sales, "14D": sales, "30D": sales },
    acos: item.acos ?? (sales > 0 ? spend / sales : 0),
    tacos: item.tacos ?? item.acos ?? 0,
    roas: item.roas ?? (spend > 0 ? sales / spend : 0),
    cvr: item.cvr ?? 0,
    inventoryDays: item.inventoryDays ?? 0,
    buyBox: item.buyBox ?? 0,
    opportunity: item.opportunity || "Hold",
    risk: item.risk || "low",
    nextAction: item.nextAction || "Review imported campaign performance.",
    impressions: item.impressions ?? 0,
    clicks: item.clicks ?? 0,
    orders: item.orders ?? 0,
    dailyBudget: item.dailyBudget ?? 0,
    sourceFile: item.sourceFile || "",
  };
}

function wireEvents() {
  els.composer.addEventListener("submit", (event) => {
    event.preventDefault();
    const prompt = els.promptInput.value.trim();
    if (!prompt) return;
    els.promptInput.value = "";
    askCopilot(prompt);
  });

  els.promptInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      els.composer.requestSubmit();
    }
  });

  document.querySelector("#newChat").addEventListener("click", () => createNewConversation());

  document.querySelector("#languageToggle")?.addEventListener("click", () => {
    window.AppI18n?.toggleLocale();
    refreshModelStatus();
  });

  els.historyToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleHistoryPopover();
  });

  document.addEventListener("click", (event) => {
    if (!els.historyPopover || els.historyPopover.hidden) return;
    if (event.target.closest(".history-menu")) return;
    closeHistoryPopover();
  });

  document.querySelector("#runDiagnosis").addEventListener("click", () => {
    askCopilot(sectionCopy[state.section].prompt);
  });

  document.querySelector("#openCommand").addEventListener("click", () => {
    els.commandDialog.showModal();
    requestAnimationFrame(() => els.commandInput.focus());
  });

  document.querySelector("#apiSettings").addEventListener("click", () => {
    els.apiEndpoint.value = state.apiEndpoint;
    els.apiToken.value = state.apiToken;
    els.apiDialog.showModal();
  });

  document.querySelector("#saveApi").addEventListener("click", () => {
    state.apiEndpoint = els.apiEndpoint.value.trim() || "/api/chat";
    state.apiToken = els.apiToken.value.trim();
    localStorage.setItem("adsCopilot.apiEndpoint", state.apiEndpoint);
    localStorage.setItem("adsCopilot.apiToken", state.apiToken);
    toast("API configuration saved.");
  });

  els.metricGrid.addEventListener("click", (event) => {
    const addMetric = event.target.closest("[data-add-metric]");
    if (addMetric) {
      openMetricDialog();
      return;
    }

    const removeMetric = event.target.closest("[data-remove-metric]");
    if (removeMetric) {
      removeCustomMetric(removeMetric.dataset.removeMetric);
    }
  });

  document.querySelector("#saveMetric").addEventListener("click", (event) => {
    event.preventDefault();
    saveCustomMetricFromDialog();
  });

  document.querySelector("#suggestMetric").addEventListener("click", async () => {
    await suggestMetricWithAgent();
  });

  document.querySelector("#fillMetricFromFile").addEventListener("click", () => {
    fillMetricFromSelectedFile();
  });

  document.querySelector("#pinContext").addEventListener("click", () => {
    state.pinned = !state.pinned;
    renderContext();
    toast(state.pinned ? "Context pinned for agent calls." : "Context pin released.");
  });

  els.globalSearch.addEventListener("input", (event) => {
    state.query = event.target.value.trim();
    renderBoard();
  });

  els.globalSearch.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && state.query) {
      askCopilot(`Search the workspace for "${state.query}" and recommend next actions.`);
    }
  });

  document.querySelectorAll(".activity-button").forEach((button) => {
    button.addEventListener("click", () => {
      switchSection(button.dataset.section);
    });
  });

  document.querySelectorAll(".workspace-item[data-context]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".workspace-item[data-context]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      state.context = button.dataset.context;
      renderContext();
      toast(`Context switched to ${state.context}.`);
    });
  });

  document.querySelectorAll("[data-playbook-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      switchSection("playbooks");
      const playbook = playbooks.find((item) => item.source === button.dataset.playbookJump);
      if (playbook) askCopilot(playbook.prompt);
    });
  });

  document.querySelectorAll(".task-item").forEach((button) => {
    button.addEventListener("click", () => askCopilot(button.dataset.prompt));
  });

  document.querySelectorAll(".prompt-kit [data-prompt]").forEach((button) => {
    button.addEventListener("click", () => askCopilot(button.dataset.prompt));
  });

  if (els.chatHistoryList) {
    els.chatHistoryList.addEventListener("click", (event) => {
      const item = event.target.closest("[data-chat-session]");
      if (!item) return;
      switchConversation(item.dataset.chatSession);
      closeHistoryPopover();
    });
  }

  els.commandDialog.addEventListener("close", () => {
    const commandMap = {
      diagnose: "Diagnose the current account with industrial playbooks.",
      negative: "Generate a negative keyword list and approval preview.",
      budget: "Recalculate budget pacing and dayparting.",
      report: "Generate a weekly executive report.",
    };
    const prompt = commandMap[els.commandDialog.returnValue];
    if (prompt) askCopilot(prompt);
  });
}

function renderApp() {
  renderTopbar();
  renderMetrics();
  renderBoard();
  renderContext();
  renderActivity();
  window.AppI18n?.translateTree(document.body);
}

function switchSection(section) {
  if (!sectionCopy[section]) return;
  state.section = section;
  renderApp();
  toast(`${sectionCopy[section].eyebrow} opened.`);
}

function renderActivity() {
  document.querySelectorAll(".activity-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.section === state.section);
    button.setAttribute("aria-pressed", String(button.dataset.section === state.section));
  });
}

function renderTopbar() {
  const copy = sectionCopy[state.section];
  els.topbar.querySelector(".eyebrow").textContent = copy.eyebrow;
  els.topbar.querySelector("h1").textContent = copy.title;
  document.querySelector("#runDiagnosis").textContent = state.section === "reports" ? "Generate report" : "Run diagnosis";
}

function renderMetrics() {
  const metrics = ranges[state.range];
  els.metricGrid.innerHTML = [
    metricCard("Ad sales", fmtCurrency.format(metrics.adSales), metrics.delta, "positive"),
    metricCard("Spend", fmtCurrency.format(metrics.spend), `Pacing ${metrics.pacing}`, "warning"),
    metricCard("ACOS", fmtPercent.format(metrics.acos), "2.9% under target", "positive"),
    metricCard("TACOS", fmtPercent.format(metrics.tacos), `ROAS ${metrics.roas.toFixed(2)}`, ""),
    ...state.customMetrics.map(customMetricCard),
    addMetricCard(),
  ].join("");
  window.AppI18n?.translateTree(els.metricGrid);
}

function renderBoard() {
  if (state.section === "campaigns") renderCampaignsSection();
  if (state.section === "playbooks") renderPlaybooksSection();
  if (state.section === "reports") renderReportsSection();
  if (state.section === "settings") renderSettingsSection();
  if (state.section === "dashboard") renderDashboardSection();
}

function renderDashboardSection() {
  els.board.innerHTML = `
    <section class="content-grid">
      ${renderCampaignHealthPanel()}
      ${renderSignalsPanel()}
    </section>
    ${renderPlaybookPanel()}
    ${renderApprovalPanel()}
    <section class="content-grid lower-grid">
      ${renderSourceMatrixPanel()}
      ${renderGithubPanel()}
    </section>
  `;
  bindBoardEvents();
}

function renderCampaignsSection() {
  const selected = getSelectedCampaign();
  els.board.innerHTML = `
    <section class="content-grid campaigns-workbench">
      ${renderCampaignHealthPanel()}
      <article class="panel detail-panel">
        <div class="panel-header">
          <div>
            <h2>${escapeHtml(selected.name)}</h2>
            <p>${escapeHtml(selected.objective)} · ${escapeHtml(selected.type)}</p>
          </div>
          <span class="status-pill ${selected.risk}">${escapeHtml(selected.risk)} risk</span>
        </div>
        <div class="detail-grid">
          <div><span>Spend</span><strong>${fmtCurrency.format(selected.spend[state.range])}</strong></div>
          <div><span>Sales</span><strong>${fmtCurrency.format(selected.sales[state.range])}</strong></div>
          <div><span>ACOS</span><strong>${fmtPercent.format(selected.acos)}</strong></div>
          <div><span>Buy Box</span><strong>${fmtPercent.format(selected.buyBox)}</strong></div>
          <div><span>Inventory</span><strong>${selected.inventoryDays} days</strong></div>
          <div><span>CVR</span><strong>${fmtPercent.format(selected.cvr)}</strong></div>
        </div>
        <div class="recommendation-block">
          <strong>Next executable action</strong>
          <p>${escapeHtml(selected.nextAction)}</p>
          <button class="primary-button" data-preview-campaign="${selected.id}">Create preview</button>
        </div>
      </article>
    </section>
    <section class="content-grid lower-grid">
      ${renderSearchTermsPanel()}
      ${renderApprovalPanel()}
    </section>
  `;
  bindBoardEvents();
}

function renderPlaybooksSection() {
  els.board.innerHTML = `
    ${renderPlaybookPanel(true)}
    <section class="content-grid lower-grid">
      <article class="panel">
        <div class="panel-header">
          <div>
            <h2>Runnable automation rules</h2>
            <p>Every rule is a simulation first, then an approval, then an execution log.</p>
          </div>
          <button class="ghost-button" data-create-rule>Build rule</button>
        </div>
        <div class="rule-stack">
          ${renderRule("Profit guardrail", "IF Buy Box < 90% OR inventory < 14 days THEN cap bids and stop budget increases.", "Active")}
          ${renderRule("Search-term waste", "IF clicks >= 35 AND orders = 0 THEN create negative exact preview.", "Preview")}
          ${renderRule("Scale exact winners", "IF ACOS < target AND CVR > 12% AND stock > 21 days THEN bid +8% with cooldown.", "Ready")}
        </div>
      </article>
      ${renderSourceMatrixPanel()}
    </section>
  `;
  bindBoardEvents();
}

function renderReportsSection() {
  els.board.innerHTML = `
    <section class="content-grid">
      <article class="panel report-panel">
        <div class="panel-header">
          <div>
            <h2>Weekly executive narrative</h2>
            <p>Generated from metrics, search terms, approvals, and change logs.</p>
          </div>
          <button class="primary-button" data-generate-report>Generate</button>
        </div>
        <div id="reportNarrative" class="report-output">
          ${buildReportNarrative()}
        </div>
      </article>
      <article class="panel">
        <div class="panel-header">
          <div>
            <h2>Operation log</h2>
            <p>Audit trail for diagnosis, approvals, and executions.</p>
          </div>
        </div>
        ${renderTimeline()}
      </article>
    </section>
    <section class="content-grid lower-grid">
      ${renderSearchTermsPanel()}
      ${renderApprovalPanel()}
    </section>
  `;
  bindBoardEvents();
}

function renderSettingsSection() {
  els.board.innerHTML = `
    <section class="content-grid">
      <article class="panel settings-panel">
        <div class="panel-header">
          <div>
            <h2>Connector contract</h2>
            <p>Local server exposes a safe agent proxy and production-shaped API boundaries.</p>
          </div>
          <button class="ghost-button" data-open-api>API settings</button>
        </div>
        <div class="settings-grid">
          ${renderSetting("Model proxy", state.apiEndpoint, "Keys stay on the server. Browser sends prompt plus structured context.")}
          ${renderSetting("Approval gate", "preview -> approve -> execute -> log", "No account-changing action is treated as done until approved.")}
          ${renderSetting("Data plane", "profiles, campaigns, search terms, operation logs", "MCP bridge first when enabled; deterministic local mock remains the fallback.")}
          ${renderSetting("Safety state", state.pinned ? "Context pinned" : "Context follows selection", "Pinned mode prevents accidental context drift during analysis.")}
        </div>
      </article>
      ${renderGithubPanel()}
    </section>
    <section class="content-grid lower-grid">
      ${renderSourceMatrixPanel()}
      ${renderApprovalPanel()}
    </section>
  `;
  bindBoardEvents();
}

function renderCampaignHealthPanel() {
  return `
    <article class="panel performance-panel">
      <div class="panel-header">
        <div>
          <h2>Campaign health</h2>
          <p>Ranked by risk, profit, and automation opportunity.</p>
        </div>
        <div class="segmented" role="tablist" aria-label="Date range">
          ${Object.keys(ranges).map((range) => `<button class="${range === state.range ? "active" : ""}" data-range="${range}">${range}</button>`).join("")}
        </div>
      </div>
      <div class="campaign-table" role="table" aria-label="Campaigns">
        <div class="table-row table-head" role="row">
          <span>Campaign</span>
          <span>Spend</span>
          <span>ACOS</span>
          <span>Opportunity</span>
        </div>
        ${filterItems(campaigns, ["name", "type", "objective", "opportunity"]).map(renderCampaignRow).join("")}
      </div>
    </article>
  `;
}

function renderCampaignRow(item) {
  return `
    <button class="table-row ${item.id === state.selectedCampaignId ? "selected" : ""}" data-campaign="${item.id}" role="row">
      <span>
        <strong>${escapeHtml(item.name)}</strong>
        <em>${escapeHtml(item.objective)} · stock ${item.inventoryDays}d</em>
      </span>
      <span>${fmtCurrency.format(item.spend[state.range])}</span>
      <span>${fmtPercent.format(item.acos)}</span>
      <span class="tag ${riskClass(item)}">${escapeHtml(item.opportunity)}</span>
    </button>
  `;
}

function renderSignalsPanel() {
  return `
    <article class="panel signal-panel">
      <div class="panel-header">
        <div>
          <h2>Copilot signals</h2>
          <p>Signals blend ads, inventory, profit, and retail context.</p>
        </div>
      </div>
      <div class="signal-list">
        ${renderSignal("danger", "Discovery waste is rising", "8 search terms drove 79 clicks with zero orders.", "Explain why SP Auto Discovery ACOS rose and create executable actions.")}
        ${renderSignal("ok", "Core keyword can scale", "CVR 15.8%, ACOS 12.3%, inventory supports 24 days.", "Create a ranking push plan for portable blender.")}
        ${renderSignal("warning", "Inventory guardrail needed", "B0C-MINI-07 has 9 days to stockout; reduce non-brand spend first.", "Create low inventory advertising guardrails.")}
      </div>
    </article>
  `;
}

function renderSignal(level, title, body, prompt) {
  const icon = level === "ok" ? "+" : level === "warning" ? "#" : "!";
  return `
    <button class="signal-item" data-prompt="${escapeHtml(prompt)}">
      <span class="signal-icon ${level}">${icon}</span>
      <div>
        <strong>${escapeHtml(title)}</strong>
        <p>${escapeHtml(body)}</p>
      </div>
    </button>
  `;
}

function renderPlaybookPanel(expanded = false) {
  return `
    <section class="panel playbook-panel ${expanded ? "expanded-panel" : ""}">
      <div class="panel-header">
        <div>
          <h2>Industrial playbook library</h2>
          <p>Productized from goal engines, rule stacks, stream bidding, AMC/DSP, and profit guardrails.</p>
        </div>
        <button class="ghost-button" data-ask-playbook>Combine</button>
      </div>
      <div class="playbook-grid">
        ${filterItems(playbooks, ["source", "title", "inherits", "build", "status"]).map(renderPlaybookCard).join("")}
      </div>
    </section>
  `;
}

function renderPlaybookCard(item) {
  return `
    <article class="playbook-card">
      <span>${escapeHtml(item.source)} · ${escapeHtml(item.status)}</span>
      <strong>${escapeHtml(item.title)}</strong>
      <p>${escapeHtml(item.inherits)}</p>
      <em>${escapeHtml(item.build)}</em>
      <button class="ghost-button" data-playbook-source="${escapeHtml(item.source)}">Use playbook</button>
    </article>
  `;
}

function renderSearchTermsPanel() {
  const selectedTerms = filterItems(searchTerms, ["term", "action"]).filter((term) => {
    return state.section !== "campaigns" || term.campaignId === state.selectedCampaignId;
  });
  return `
    <article class="panel">
      <div class="panel-header">
        <div>
          <h2>Search term workbench</h2>
          <p>Promote winners, reduce inefficient terms, and preview negatives.</p>
        </div>
        <button class="ghost-button" data-preview-negatives>Preview negatives</button>
      </div>
      <div class="search-term-table">
        <div class="search-term-row table-head">
          <span>Term</span><span>Clicks</span><span>Orders</span><span>ACOS</span><span>Action</span>
        </div>
        ${selectedTerms.map(renderSearchTermRow).join("") || `<div class="empty-state">No matching search terms.</div>`}
      </div>
    </article>
  `;
}

function renderSearchTermRow(term) {
  return `
    <button class="search-term-row" data-term="${escapeHtml(term.term)}">
      <span><strong>${escapeHtml(term.term)}</strong><em>${escapeHtml(campaignById(term.campaignId).name)}</em></span>
      <span>${term.clicks}</span>
      <span>${term.orders}</span>
      <span>${term.acos == null ? "n/a" : fmtPercent.format(term.acos)}</span>
      <span>${escapeHtml(term.action)}</span>
    </button>
  `;
}

function renderApprovalPanel() {
  return `
    <section class="panel action-console">
      <div class="panel-header">
        <div>
          <h2>Pending approvals</h2>
          <p>Every account-changing action is previewed before execution.</p>
        </div>
        <button class="ghost-button" data-approve-all>Approve all</button>
      </div>
      <div class="action-list">
        ${state.actions.length ? state.actions.map(renderActionCard).join("") : `<div class="action-card"><strong>No pending actions</strong><p>Copilot-generated bid, negative, budget, or campaign actions appear here for approval.</p></div>`}
      </div>
    </section>
  `;
}

function renderActionCard(action, index) {
  return `
    <article class="action-card">
      <span class="status-pill ${action.status === "ready" ? "medium" : "low"}">${escapeHtml(action.status)}</span>
      <strong>${escapeHtml(action.title)}</strong>
      <p>${escapeHtml(action.body)}</p>
      <footer>
        <button class="ghost-button" data-reject="${index}">Reject</button>
        <button class="primary-button" data-approve="${index}">Approve</button>
      </footer>
    </article>
  `;
}

function renderSourceMatrixPanel() {
  return `
    <article class="panel">
      <div class="panel-header">
        <div>
          <h2>Platform inheritance map</h2>
          <p>What we inherit as product primitives.</p>
        </div>
      </div>
      <div class="source-matrix">
        ${sourceMatrix.map(([primitive, source, build]) => `
          <div class="source-row">
            <strong>${escapeHtml(primitive)}</strong>
            <span>${escapeHtml(source)}</span>
            <p>${escapeHtml(build)}</p>
          </div>
        `).join("")}
      </div>
    </article>
  `;
}

function renderGithubPanel() {
  return `
    <article class="panel">
      <div class="panel-header">
        <div>
          <h2>Connector roadmap</h2>
          <p>Reference projects for API clients and agent connectors.</p>
        </div>
      </div>
      <div class="github-list">
        ${githubRefs.map((item) => `
          <a class="github-item" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(item.use)}</span>
          </a>
        `).join("")}
      </div>
    </article>
  `;
}

function renderRule(title, body, status) {
  return `
    <article class="rule-card">
      <span>${escapeHtml(status)}</span>
      <strong>${escapeHtml(title)}</strong>
      <p>${escapeHtml(body)}</p>
      <button class="ghost-button" data-rule="${escapeHtml(title)}">Simulate</button>
    </article>
  `;
}

function renderSetting(title, value, body) {
  return `
    <article class="setting-card">
      <span>${escapeHtml(title)}</span>
      <strong>${escapeHtml(value)}</strong>
      <p>${escapeHtml(body)}</p>
    </article>
  `;
}

function renderTimeline() {
  return `
    <div class="timeline">
      ${state.logs.map((log) => `
        <div class="timeline-item">
          <span>${escapeHtml(log.time)}</span>
          <strong>${escapeHtml(log.event)}</strong>
          <p>${escapeHtml(log.actor)} · ${escapeHtml(log.result)}</p>
        </div>
      `).join("")}
    </div>
  `;
}

function bindBoardEvents() {
  els.board.querySelectorAll("[data-range]").forEach((button) => {
    button.addEventListener("click", () => {
      state.range = button.dataset.range;
      renderMetrics();
      renderBoard();
      toast(`Date range switched to ${state.range}.`);
    });
  });

  els.board.querySelectorAll("[data-campaign]").forEach((row) => {
    row.addEventListener("click", () => {
      state.selectedCampaignId = row.dataset.campaign;
      if (!state.pinned) state.context = campaignById(row.dataset.campaign).name;
      renderBoard();
      renderContext();
    });
  });

  els.board.querySelectorAll("[data-preview-campaign]").forEach((button) => {
    button.addEventListener("click", () => {
      const campaign = campaignById(button.dataset.previewCampaign);
      queueAction(createAction(`Preview ${campaign.opportunity.toLowerCase()} action`, campaign.nextAction, "CAMPAIGN_OPTIMIZATION_PREVIEW", campaign.id));
    });
  });

  els.board.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => askCopilot(button.dataset.prompt));
  });

  els.board.querySelectorAll("[data-playbook-source]").forEach((button) => {
    button.addEventListener("click", () => {
      const playbook = playbooks.find((item) => item.source === button.dataset.playbookSource);
      if (playbook) askCopilot(playbook.prompt);
    });
  });

  const askPlaybook = els.board.querySelector("[data-ask-playbook]");
  if (askPlaybook) {
    askPlaybook.addEventListener("click", () => {
      askCopilot("Combine the best ideas from Pacvue, Perpetua, Teikametrics, Intentwise, and Scale Insights into a practical MVP roadmap for this account.");
    });
  }

  els.board.querySelectorAll("[data-term]").forEach((button) => {
    button.addEventListener("click", () => askCopilot(`Analyze search term "${button.dataset.term}" and create an approval-ready action.`));
  });

  const previewNegatives = els.board.querySelector("[data-preview-negatives]");
  if (previewNegatives) {
    previewNegatives.addEventListener("click", () => {
      queueAction(createAction("Preview negative search terms", "Add manual juicer and bottle replacement to a reviewable negative list before writing to Amazon Ads.", "NEGATIVE_KEYWORD_PREVIEW", state.selectedCampaignId));
    });
  }

  els.board.querySelectorAll("[data-approve]").forEach((button) => {
    button.addEventListener("click", () => approveAction(Number(button.dataset.approve)));
  });

  els.board.querySelectorAll("[data-reject]").forEach((button) => {
    button.addEventListener("click", () => rejectAction(Number(button.dataset.reject)));
  });

  const approveAll = els.board.querySelector("[data-approve-all]");
  if (approveAll) {
    approveAll.addEventListener("click", () => {
      const count = state.actions.length;
      while (state.actions.length) approveAction(0, false);
      renderBoard();
      toast(`${count} actions approved and logged.`);
    });
  }

  const generateReport = els.board.querySelector("[data-generate-report]");
  if (generateReport) {
    generateReport.addEventListener("click", () => askCopilot("Generate a weekly executive report with performance, what changed, risks, and approved actions."));
  }

  const createRule = els.board.querySelector("[data-create-rule]");
  if (createRule) {
    createRule.addEventListener("click", () => queueAction(createAction("Create stacked automation rule", "Simulate search-term waste + inventory guardrail + bid cooldown before activation.", "RULE_STACK_PREVIEW", state.selectedCampaignId)));
  }

  els.board.querySelectorAll("[data-rule]").forEach((button) => {
    button.addEventListener("click", () => {
      queueAction(createAction(`Simulate rule: ${button.dataset.rule}`, "Simulation completed with preview-only output. Review before enabling execution.", "RULE_SIMULATION", state.selectedCampaignId));
    });
  });

  const openApi = els.board.querySelector("[data-open-api]");
  if (openApi) {
    openApi.addEventListener("click", () => document.querySelector("#apiSettings").click());
  }

  enhanceResizablePanels();
}

function initResizableShell() {
  applyShellLayout();

  document.querySelectorAll("[data-shell-resizer]").forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const side = handle.dataset.shellResizer;
      const startX = event.clientX;
      const startWidth = getShellWidth(side);

      handle.classList.add("dragging");
      document.body.classList.add("layout-dragging");
      handle.setPointerCapture(event.pointerId);

      const onPointerMove = (moveEvent) => {
        const delta = moveEvent.clientX - startX;
        const nextWidth = side === "workspace" ? startWidth + delta : startWidth - delta;
        setShellWidth(side, nextWidth);
      };

      const onPointerUp = () => {
        handle.classList.remove("dragging");
        document.body.classList.remove("layout-dragging");
        saveShellLayout();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointercancel", onPointerUp);
      };

      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
    });

    handle.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const side = handle.dataset.shellResizer;
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const step = event.shiftKey ? 48 : 16;
      setShellWidth(side, getShellWidth(side) + (side === "workspace" ? direction : -direction) * step);
      saveShellLayout();
    });
  });
}

function applyShellLayout() {
  if (Number.isFinite(layoutPrefs.shell.workspace)) {
    document.documentElement.style.setProperty("--workspace-width", `${layoutPrefs.shell.workspace}px`);
  }
  if (Number.isFinite(layoutPrefs.shell.copilot)) {
    document.documentElement.style.setProperty("--copilot-width", `${layoutPrefs.shell.copilot}px`);
  }
}

function getShellWidth(side) {
  const property = side === "workspace" ? "--workspace-width" : "--copilot-width";
  const fallback = side === "workspace" ? 266 : 386;
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(property));
  return Number.isFinite(value) ? value : fallback;
}

function setShellWidth(side, width) {
  const limits = side === "workspace" ? [150, 420] : [240, 620];
  const nextWidth = clamp(Math.round(width), limits[0], limits[1]);
  const property = side === "workspace" ? "--workspace-width" : "--copilot-width";
  document.documentElement.style.setProperty(property, `${nextWidth}px`);
  layoutPrefs.shell[side] = nextWidth;
}

function saveShellLayout() {
  localStorage.setItem(layoutStorageKeys.shell, JSON.stringify(layoutPrefs.shell));
}

function enhanceResizablePanels() {
  els.board.querySelectorAll(".panel").forEach((panel) => {
    const panelId = getPanelId(panel);
    const storageId = `${state.section}:${panelId}`;
    panel.dataset.panelId = storageId;

    const saved = layoutPrefs.panels[storageId];
    if (saved) applyPanelSpan(panel, saved.cols, saved.rows);

    if (!panel.querySelector(".panel-resize-grip")) {
      const grip = document.createElement("button");
      grip.type = "button";
      grip.className = "panel-resize-grip";
      grip.title = "Drag to resize module. Double-click to reset.";
      grip.setAttribute("aria-label", "Resize module");
      panel.appendChild(grip);

      grip.addEventListener("pointerdown", (event) => startPanelResize(event, panel, storageId));
      grip.addEventListener("dblclick", (event) => {
        event.preventDefault();
        delete layoutPrefs.panels[storageId];
        panel.style.removeProperty("--panel-col-span");
        panel.style.removeProperty("--panel-row-span");
        savePanelLayout();
      });
    }
  });
}

function startPanelResize(event, panel, storageId) {
  event.preventDefault();
  event.stopPropagation();

  const boardStyles = getComputedStyle(els.board);
  const gap = parseFloat(boardStyles.gap) || 0;
  const colUnit = Math.max(44, (els.board.clientWidth - gap * 11) / 12 + gap);
  const rowUnit = Math.max(32, parseFloat(boardStyles.gridAutoRows) + gap || 42);
  const startX = event.clientX;
  const startY = event.clientY;
  const startCols = getPanelSpan(panel, "--panel-col-span", 6);
  const startRows = getPanelSpan(panel, "--panel-row-span", 6);

  panel.classList.add("is-resizing");
  document.body.classList.add("panel-resize-dragging");
  event.currentTarget.setPointerCapture(event.pointerId);

  const onPointerMove = (moveEvent) => {
    const cols = clamp(startCols + Math.round((moveEvent.clientX - startX) / colUnit), 3, 12);
    const rows = clamp(startRows + Math.round((moveEvent.clientY - startY) / rowUnit), 4, 18);
    applyPanelSpan(panel, cols, rows);
    layoutPrefs.panels[storageId] = { cols, rows };
  };

  const onPointerUp = () => {
    panel.classList.remove("is-resizing");
    document.body.classList.remove("panel-resize-dragging");
    savePanelLayout();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
  };

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
}

function applyPanelSpan(panel, cols, rows) {
  panel.style.setProperty("--panel-col-span", clamp(Number(cols) || 6, 3, 12));
  panel.style.setProperty("--panel-row-span", clamp(Number(rows) || 6, 4, 18));
}

function getPanelSpan(panel, property, fallback) {
  const inlineValue = parseInt(panel.style.getPropertyValue(property), 10);
  if (Number.isFinite(inlineValue)) return inlineValue;
  const computedValue = parseInt(getComputedStyle(panel).getPropertyValue(property), 10);
  return Number.isFinite(computedValue) ? computedValue : fallback;
}

function getPanelId(panel) {
  const title = panel.querySelector("h2")?.textContent || "module";
  const roleClass = [...panel.classList].find((className) => className !== "panel" && className.endsWith("-panel")) || "panel";
  return `${roleClass}-${slugify(title)}`;
}

function savePanelLayout() {
  localStorage.setItem(layoutStorageKeys.panels, JSON.stringify(layoutPrefs.panels));
}

async function askCopilot(prompt) {
  addMessage("user", prompt);
  const pending = addMessage("assistant", "Analyzing live workspace state, campaign risk, search terms, rule stack, and approvals...");

  try {
    const response = await callAgent(prompt);
    updateMessage(pending, response.answer || buildLocalAnswer(prompt));
    if (response.actions?.length) {
      response.actions.forEach((action) => queueAction(normalizeAction(action), false));
      renderBoard();
    }
    logEvent("Agent", `Answered: ${shorten(prompt)}`, response.source || "ready");
  } catch (error) {
    updateMessage(pending, `${buildLocalAnswer(prompt)}\n\nModel status: ${error.message || "agent endpoint unavailable"}. Showing deterministic local workspace answer.`);
    logEvent("Agent", `Fallback answer: ${shorten(prompt)}`, "local");
    refreshModelStatus();
  }
}

async function callAgent(prompt) {
  const response = await fetch(state.apiEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(state.apiToken ? { Authorization: `Bearer ${state.apiToken}` } : {}),
    },
    body: JSON.stringify({
      prompt,
      context: buildAgentContext(),
    }),
  });

  if (!response.ok) {
    let detail = `Agent API failed: ${response.status}`;
    try {
      const errorBody = await response.json();
      detail = errorBody.detail || errorBody.error || detail;
    } catch {
      // Keep the status-only message.
    }
    throw new Error(detail);
  }
  return response.json();
}

async function refreshModelStatus() {
  try {
    const response = await fetch("/api/status");
    const status = await response.json();
    const mcpLabel = status.mcp?.enabled ? ` + MCP: ${status.mcp.provider}` : "";
    els.modelStatus.textContent = status.minimaxEnabled ? `MiniMax: enabled${mcpLabel}` : `Local agent: ready${mcpLabel}`;
    els.modelStatus.title = status.minimaxEnabled
      ? "MiniMax key is loaded on the server."
      : "No model key is loaded. The local deterministic agent is active.";
  } catch {
    els.modelStatus.textContent = "Static mode";
  }
}

function buildAgentContext() {
  return {
    workspace: "US Brand Alpha",
    selectedContext: state.context,
    selectedCampaign: getSelectedCampaign(),
    pinnedContext: state.pinned,
    marketplace: "ATVPDKIKX0DER",
    currency: "USD",
    dateRange: state.range,
    metrics: ranges[state.range],
    customMetrics: state.customMetrics,
    campaignSnapshot: campaigns,
    searchTerms,
    pendingActions: state.actions,
    operationLogs: state.logs,
    conversationMessages: getConversationContext(),
    industrialPlaybooks: playbooks,
    connectorRoadmap: githubRefs,
    risks: [
      "SP Auto Discovery has high-click zero-order search terms",
      "B0C-MINI-07 inventory covers 9 days",
      "Daily budget pacing is projected above target",
    ],
  };
}

function buildLocalAnswer(prompt) {
  const lower = prompt.toLowerCase();
  const selected = getSelectedCampaign();
  const zh = window.AppI18n?.isChinese();
  const translate = window.AppI18n?.translate || ((value) => value);
  const lines = zh
    ? [
        `当前上下文：${translate(state.context)}，日期范围：${state.range}。`,
        "",
        "工业级执行模型：",
        "1. 目标引擎：每个 ASIN/广告活动都有目标 ACOS、预算、目标和生命周期状态。",
        "2. 商业护栏：当 Buy Box、库存或利润率不安全时阻止扩量动作。",
        "3. 规则栈：搜索词浪费、竞价变更、预算进度和分时投放都先作为预览运行。",
        "4. 审批流：预览 -> 审批 -> 执行 -> 操作日志。",
        "",
        `选中的广告活动：${translate(selected.name)}，ACOS ${fmtPercent.format(selected.acos)}，花费 ${fmtCurrency.format(selected.spend[state.range])}。`,
        `建议动作：${translate(selected.nextAction)}`,
      ]
    : [
        `Current context: ${state.context}, date range: ${state.range}.`,
        "",
        "Industrial execution model:",
        "1. Goal engine: every ASIN/campaign has target ACOS, budget, objective, lifecycle state.",
        "2. Commerce guardrails: block scale actions when Buy Box, inventory, or margin is unsafe.",
        "3. Rule stack: search-term waste, bid changes, budget pacing, and dayparting run as previews first.",
        "4. Approval workflow: preview -> approve -> execute -> operation log.",
        "",
        `Selected campaign: ${selected.name}, ACOS ${fmtPercent.format(selected.acos)}, spend ${fmtCurrency.format(selected.spend[state.range])}.`,
        `Recommended action: ${selected.nextAction}`,
      ];

  if (lower.includes("negative") || lower.includes("waste") || prompt.includes("否词") || prompt.includes("浪费")) {
    lines.push(
      "",
      zh
        ? "否词预览：manual juicer 和 bottle replacement 应进入可复核的否定列表；usb blender 应先降价，而不是立即否定。"
        : "Negative preview: manual juicer and bottle replacement should enter a reviewable negative list; usb blender should be reduced first, not immediately negated."
    );
  }

  if (lower.includes("budget") || lower.includes("pacing") || prompt.includes("预算")) {
    lines.push(
      "",
      zh
        ? "预算计划：探索活动预算降低 20%，把 $600 转给精准/视频赢家活动，并且仅在库存 > 21 天时应用 11:00-18:00 分时投放。"
        : "Budget plan: reduce discovery budget 20%, move $600 to exact/video winners, and apply 11:00-18:00 dayparting only when inventory > 21 days."
    );
  }

  if (lower.includes("report") || prompt.includes("报告")) {
    lines.push("", stripHtml(buildReportNarrative()));
  }

  return lines.join("\n");
}

function buildReportNarrative() {
  const metrics = ranges[state.range];
  const approved = state.logs.filter((log) => log.result === "Approved").length;
  if (window.AppI18n?.isChinese()) {
    return `
      <p><strong>表现：</strong>${fmtCurrency.format(metrics.adSales)} 广告销售额，花费 ${fmtCurrency.format(metrics.spend)}，ACOS ${fmtPercent.format(metrics.acos)}，TACOS ${fmtPercent.format(metrics.tacos)}。</p>
      <p><strong>变化：</strong>探索流量效率偏低，而精准和视频赢家活动低于目标 ACOS。花费进度为 ${metrics.pacing}，智能体应优先重新分配预算，而不是全面削减。</p>
      <p><strong>风险：</strong>扩量动作必须先检查 Buy Box 和库存。当前最高风险是 SP 自动探索浪费以及低库存 ASIN 护栏。</p>
      <p><strong>已批准动作：</strong>本会话已批准 ${approved} 个动作。剩余预览继续停留在审批队列。</p>
    `;
  }
  return `
    <p><strong>Performance:</strong> ${fmtCurrency.format(metrics.adSales)} ad sales on ${fmtCurrency.format(metrics.spend)} spend, ACOS ${fmtPercent.format(metrics.acos)}, TACOS ${fmtPercent.format(metrics.tacos)}.</p>
    <p><strong>What changed:</strong> discovery traffic is inefficient while exact and video winners are below target ACOS. Spend pacing is ${metrics.pacing}, so the agent should reallocate rather than broadly cut.</p>
    <p><strong>Risk:</strong> scale actions must check Buy Box and inventory before execution. Current highest risk is SP Auto Discovery waste plus low-stock ASIN guardrails.</p>
    <p><strong>Approved actions:</strong> ${approved} action${approved === 1 ? "" : "s"} approved in this session. Remaining previews stay in the approval queue.</p>
  `;
}

function queueAction(action, rerender = true) {
  state.actions = [action, ...state.actions].slice(0, 12);
  logEvent("Agent", `Queued: ${action.title}`, "Needs approval");
  if (rerender) {
    renderBoard();
    toast("Preview queued for approval.");
  }
}

function approveAction(index, rerender = true) {
  const action = state.actions.splice(index, 1)[0];
  if (!action) return;
  logEvent("Operator", `Approved: ${action.title}`, "Approved");
  addMessage("assistant", `Approved preview: ${action.title}\nPayload: ${JSON.stringify(action.payload)}`);
  if (rerender) {
    renderBoard();
    toast("Action approved and logged.");
  }
}

function rejectAction(index) {
  const action = state.actions.splice(index, 1)[0];
  if (!action) return;
  logEvent("Operator", `Rejected: ${action.title}`, "Rejected");
  renderBoard();
  toast("Action rejected.");
}

function logEvent(actor, event, result) {
  const now = new Date();
  state.logs = [
    { time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), actor, event, result },
    ...state.logs,
  ].slice(0, 10);
}

function createAction(title, body, type, campaignId) {
  return {
    title,
    body,
    status: "ready",
    payload: {
      type,
      campaignId,
      context: "US Brand Alpha",
      previewOnly: true,
      createdAt: new Date().toISOString(),
    },
  };
}

function normalizeAction(action) {
  return {
    title: action.title || "Generated action preview",
    body: action.body || "Review this generated change before execution.",
    status: "ready",
    payload: {
      ...(action.payload || {}),
      previewOnly: true,
      createdAt: new Date().toISOString(),
    },
  };
}

function ensureActiveConversation() {
  state.conversations = normalizeConversations(state.conversations);
  let active = state.conversations.find((session) => session.id === state.activeConversationId);
  if (!active) active = createConversationRecord();
  state.activeConversationId = active.id;
  persistConversations();
}

function createNewConversation() {
  const active = getActiveConversation();
  if (active && !active.messages.length) {
    renderMessagesFromActiveConversation();
    return;
  }
  const session = createConversationRecord();
  state.activeConversationId = session.id;
  persistConversations();
  renderMessagesFromActiveConversation();
  renderConversationHistory();
  addWelcomeMessage();
  toast("New conversation started.");
}

function createConversationRecord() {
  const now = new Date().toISOString();
  const session = {
    id: `chat-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    title: "New conversation",
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
  state.conversations = [session, ...state.conversations].slice(0, 40);
  return session;
}

function switchConversation(id) {
  if (!state.conversations.some((session) => session.id === id)) return;
  state.activeConversationId = id;
  persistConversations();
  renderMessagesFromActiveConversation();
  renderConversationHistory();
}

function toggleHistoryPopover() {
  if (!els.historyPopover || !els.historyToggle) return;
  const nextOpen = els.historyPopover.hidden;
  els.historyPopover.hidden = !nextOpen;
  els.historyToggle.setAttribute("aria-expanded", String(nextOpen));
  if (nextOpen) renderConversationHistory();
}

function closeHistoryPopover() {
  if (!els.historyPopover || !els.historyToggle) return;
  els.historyPopover.hidden = true;
  els.historyToggle.setAttribute("aria-expanded", "false");
}

function getActiveConversation() {
  return state.conversations.find((session) => session.id === state.activeConversationId) || state.conversations[0];
}

function addWelcomeMessage() {
  addMessage(
    "assistant",
    "Workspace loaded. Ask about diagnosis, bids, negatives, budgets, reports, or click any module to generate approval-ready actions."
  );
}

function renderMessagesFromActiveConversation() {
  els.messages.innerHTML = "";
  const session = getActiveConversation();
  if (!session) return;
  session.messages.forEach((message) => addMessage(message.role, message.content, { persist: false, id: message.id }));
}

function renderConversationHistory() {
  if (!els.chatHistoryList) return;
  const sessions = state.conversations.filter((session) => session.messages.some((message) => message.role === "user"));
  if (!sessions.length) {
    els.chatHistoryList.innerHTML = `<div class="chat-history-empty">No previous conversations.</div>`;
    return;
  }
  els.chatHistoryList.innerHTML = sessions
    .map((session) => {
      const lastUser = [...session.messages].reverse().find((message) => message.role === "user");
      const lastAssistant = [...session.messages].reverse().find((message) => message.role === "assistant");
      const count = session.messages.filter((message) => message.role === "user").length;
      const active = session.id === state.activeConversationId ? " active" : "";
      return `
        <button class="chat-history-item${active}" data-chat-session="${escapeHtml(session.id)}">
          <strong>${escapeHtml(lastUser ? shorten(stripHtml(lastUser.content)) : session.title || "New conversation")}</strong>
          <span>${escapeHtml(lastAssistant ? shorten(stripHtml(lastAssistant.content)) : "No answer yet")}</span>
          <em>${count} turn${count === 1 ? "" : "s"}</em>
        </button>
      `;
    })
    .join("");
}

function persistConversations() {
  localStorage.setItem(chatStorageKeys.sessions, JSON.stringify(state.conversations));
  localStorage.setItem(chatStorageKeys.activeId, state.activeConversationId);
}

function normalizeConversations(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((session) => session && session.id)
    .map((session) => ({
      id: String(session.id),
      title: session.title || "New conversation",
      createdAt: session.createdAt || new Date().toISOString(),
      updatedAt: session.updatedAt || session.createdAt || new Date().toISOString(),
      messages: Array.isArray(session.messages)
        ? session.messages
            .filter((message) => message && message.role && typeof message.content === "string")
            .map((message) => ({
              id: message.id || `msg-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
              role: message.role,
              content: message.content,
              createdAt: message.createdAt || new Date().toISOString(),
            }))
        : [],
    }));
}

function saveMessage(role, content, id) {
  const session = getActiveConversation();
  if (!session) return;
  const now = new Date().toISOString();
  session.messages.push({ id, role, content, createdAt: now });
  session.updatedAt = now;
  if (role === "user" && (!session.title || session.title === "New conversation")) {
    session.title = shorten(content, 48);
  }
  state.conversations = [session, ...state.conversations.filter((item) => item.id !== session.id)].slice(0, 40);
  persistConversations();
  renderConversationHistory();
}

function updateMessage(node, content) {
  node.textContent = content;
  const session = getActiveConversation();
  const message = session?.messages.find((item) => item.id === node.dataset.messageId);
  if (message) {
    message.content = content;
    session.updatedAt = new Date().toISOString();
    persistConversations();
    renderConversationHistory();
  }
}

function getConversationContext() {
  const session = getActiveConversation();
  return session ? session.messages.slice(-12).map(({ role, content, createdAt }) => ({ role, content, createdAt })) : [];
}

function renderContext() {
  els.contextLabel.textContent = `${state.pinned ? "Pinned" : "Context"}: ${state.context}`;
  document.querySelector("#pinContext").classList.toggle("active", state.pinned);
}

function addMessage(role, content, options = {}) {
  const node = document.createElement("div");
  node.className = `message ${role}`;
  node.textContent = content;
  const messageId = options.id || `msg-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  node.dataset.messageId = messageId;
  els.messages.appendChild(node);
  els.messages.scrollTop = els.messages.scrollHeight;
  if (options.persist !== false) saveMessage(role, content, messageId);
  return node;
}

function metricCard(label, value, caption, tone) {
  return `
    <article class="metric-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <em class="${tone}">${escapeHtml(caption)}</em>
    </article>
  `;
}

function customMetricCard(metric) {
  return `
    <article class="metric-card custom-metric-card">
      <button class="metric-remove" type="button" title="Remove metric" aria-label="Remove metric" data-remove-metric="${escapeHtml(metric.id)}">×</button>
      <span>${escapeHtml(metric.label)}</span>
      <strong>${escapeHtml(metric.value)}</strong>
      <em>${escapeHtml(metric.note || "Custom metric")}</em>
    </article>
  `;
}

function addMetricCard() {
  const disabled = state.customMetrics.length >= maxCustomMetrics ? " disabled" : "";
  const title = state.customMetrics.length >= maxCustomMetrics ? "Custom metric limit reached" : "Add metric";
  const note = state.customMetrics.length >= maxCustomMetrics ? "Remove one to add another" : "Add a metric you track";
  return `
    <button class="metric-card metric-add-card" type="button" title="${title}" aria-label="${title}" data-add-metric${disabled}>
      <span>Custom</span>
      <strong>+</strong>
      <em>${note}</em>
    </button>
  `;
}

function openMetricDialog() {
  if (state.customMetrics.length >= maxCustomMetrics) {
    toast("Custom metric limit reached.");
    return;
  }
  els.metricName.value = "";
  els.metricValue.value = "";
  els.metricNote.value = "";
  els.metricFile.value = "";
  els.metricHelperText.textContent = "Custom metrics are saved on this device and stay compact so the dashboard remains readable.";
  els.metricDialog.showModal();
  window.AppI18n?.translateTree(els.metricDialog);
  requestAnimationFrame(() => els.metricName.focus());
}

function fillMetricSuggestion(metric) {
  if (!metric) return;
  els.metricName.value = metric.label;
  els.metricValue.value = metric.value;
  els.metricNote.value = metric.note;
  els.metricHelperText.textContent = metric.reason || "Metric draft filled by the assistant.";
  window.AppI18n?.translateTree(els.metricDialog);
}

async function suggestMetricWithAgent() {
  const button = document.querySelector("#suggestMetric");
  button.disabled = true;
  const previousText = button.textContent;
  button.textContent = "Asking agent...";
  els.metricHelperText.textContent = "Agent is reading the current workspace and preparing a metric draft.";
  window.AppI18n?.translateTree(els.metricDialog);

  try {
    const response = await callMetricSuggestionAgent();
    const suggestion = normalizeMetricSuggestion(response.metricSuggestion || parseMetricSuggestion(response.answer));
    if (suggestion) {
      fillMetricSuggestion({ ...suggestion, reason: suggestion.reason || "Metric draft filled by the agent." });
      toast("Metric draft filled by agent.");
      return;
    }
    showMetricAgentFailure();
  } catch (error) {
    showMetricAgentFailure();
  } finally {
    button.disabled = false;
    button.textContent = previousText;
    window.AppI18n?.translateTree(els.metricDialog);
  }
}

function showMetricAgentFailure() {
  els.metricHelperText.textContent = "Model call failed.";
  toast("Model call failed.");
  window.AppI18n?.translateTree(els.metricDialog);
}

async function callMetricSuggestionAgent() {
  const selected = getSelectedCampaign();
  const response = await fetch(state.apiEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(state.apiToken ? { Authorization: `Bearer ${state.apiToken}` } : {}),
    },
    body: JSON.stringify({
      prompt: [
        "Suggest one custom dashboard metric for the Add Metric dialog.",
        "Return JSON only with this shape:",
        '{"metricSuggestion":{"label":"short metric name","value":"display value","note":"short note","reason":"why this helps"}}',
        "Use the selected campaign and current date range. Prefer a metric the dashboard does not already show.",
        `Selected campaign: ${selected.name}.`,
      ].join("\n"),
      context: buildAgentContext(),
      responseFormat: "metricSuggestion",
    }),
  });

  if (!response.ok) throw new Error(`Agent failed: ${response.status}`);
  return response.json();
}

function parseMetricSuggestion(answer) {
  if (!answer) return null;
  const match = String(answer).match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]);
    return parsed.metricSuggestion || parsed;
  } catch {
    return null;
  }
}

function normalizeMetricSuggestion(value) {
  if (!value || typeof value !== "object") return null;
  const label = String(value.label || value.name || "").trim().slice(0, 28);
  const metricValue = String(value.value || "").trim().slice(0, 18);
  if (!label || !metricValue) return null;
  return {
    label,
    value: metricValue,
    note: String(value.note || value.description || "Agent suggested metric").trim().slice(0, 36),
    reason: String(value.reason || "").trim(),
  };
}

function suggestMetricFromWorkspace() {
  const selected = getSelectedCampaign();
  const candidates = [
    {
      label: "CVR",
      value: fmtPercent.format(selected.cvr),
      note: `${selected.name} conversion rate`,
      reason: "Suggested from the selected campaign conversion rate.",
    },
    {
      label: "ROAS",
      value: (selected.sales[state.range] / Math.max(selected.spend[state.range], 1)).toFixed(2),
      note: `${selected.name} return on ad spend`,
      reason: "Suggested from selected campaign sales divided by spend.",
    },
    {
      label: "Inventory days",
      value: `${selected.inventoryDays}d`,
      note: `${selected.name} stock guardrail`,
      reason: "Suggested because inventory is used as an advertising guardrail.",
    },
    {
      label: "Buy Box",
      value: fmtPercent.format(selected.buyBox),
      note: `${selected.name} retail readiness`,
      reason: "Suggested because Buy Box affects whether scale actions are safe.",
    },
  ];

  return candidates.find((candidate) => !state.customMetrics.some((metric) => metric.label.toLowerCase() === candidate.label.toLowerCase())) || candidates[0];
}

async function fillMetricFromSelectedFile() {
  const file = els.metricFile.files?.[0];
  if (!file) {
    toast("Choose a file first.");
    return;
  }

  try {
    const text = await file.text();
    const suggestion = suggestMetricFromFile(text, file.name);
    if (!suggestion) {
      toast("No usable metric found in file.");
      return;
    }
    fillMetricSuggestion(suggestion);
  } catch {
    toast("Could not read the selected file.");
  }
}

function suggestMetricFromFile(text, fileName) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  if (fileName.toLowerCase().endsWith(".json")) {
    const jsonMetric = suggestMetricFromJson(trimmed, fileName);
    if (jsonMetric) return jsonMetric;
  }

  const rows = trimmed
    .split(/\r?\n/)
    .map((line) => splitDelimitedLine(line))
    .filter((row) => row.some((cell) => cell.trim()));

  if (rows.length < 2) return null;

  const headers = rows[0].map((header) => header.trim() || "Metric");
  const dataRows = rows.slice(1);
  const numericColumns = headers
    .map((header, index) => {
      const values = dataRows.map((row) => parseNumericValue(row[index])).filter(Number.isFinite);
      const score = values.length;
      const average = score ? values.reduce((sum, value) => sum + value, 0) / score : 0;
      return { header, index, values, score, average };
    })
    .filter((column) => column.score);

  if (!numericColumns.length) return null;

  const preferred = numericColumns.find((column) => /acos|tacos|cvr|roas|conversion|spend|sales|orders|clicks|库存|转化|花费|销售/i.test(column.header)) || numericColumns[0];
  const latest = preferred.values[preferred.values.length - 1];
  return {
    label: preferred.header.slice(0, 28),
    value: formatImportedMetricValue(preferred.header, latest),
    note: `Imported from ${fileName}`.slice(0, 36),
    reason: `Assistant found "${preferred.header}" in the uploaded file.`,
  };
}

function suggestMetricFromJson(text, fileName) {
  try {
    const value = JSON.parse(text);
    const records = Array.isArray(value) ? value : [value];
    const firstRecord = records.find((item) => item && typeof item === "object" && !Array.isArray(item));
    if (!firstRecord) return null;
    const entry = Object.entries(firstRecord).find(([, item]) => Number.isFinite(Number(item)));
    if (!entry) return null;
    const [label, rawValue] = entry;
    return {
      label: label.slice(0, 28),
      value: formatImportedMetricValue(label, Number(rawValue)),
      note: `Imported from ${fileName}`.slice(0, 36),
      reason: `Assistant found "${label}" in the uploaded JSON.`,
    };
  } catch {
    return null;
  }
}

function splitDelimitedLine(line) {
  const delimiter = line.includes("\t") ? "\t" : ",";
  const cells = [];
  let current = "";
  let quoted = false;
  for (const char of line) {
    if (char === '"') {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseNumericValue(value) {
  if (value == null) return NaN;
  const cleaned = String(value).replace(/[$,%\s,]/g, "");
  if (!cleaned) return NaN;
  return Number(cleaned);
}

function formatImportedMetricValue(label, value) {
  if (/acos|tacos|cvr|conversion|rate|率/i.test(label)) {
    return `${value > 1 ? value.toFixed(1) : (value * 100).toFixed(1)}%`;
  }
  if (/spend|sales|revenue|cost|花费|销售|收入/i.test(label)) {
    return fmtCurrency.format(value);
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function saveCustomMetricFromDialog() {
  const metric = {
    id: `metric-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    label: els.metricName.value.trim(),
    value: els.metricValue.value.trim(),
    note: els.metricNote.value.trim(),
  };

  if (!metric.label || !metric.value) {
    toast("Metric name and value are required.");
    return;
  }

  state.customMetrics = [...state.customMetrics, metric].slice(0, maxCustomMetrics);
  saveCustomMetrics();
  renderMetrics();
  els.metricDialog.close();
  toast("Metric added.");
}

function removeCustomMetric(id) {
  state.customMetrics = state.customMetrics.filter((metric) => metric.id !== id);
  saveCustomMetrics();
  renderMetrics();
  toast("Metric removed.");
}

function saveCustomMetrics() {
  localStorage.setItem(customMetricStorageKey, JSON.stringify(state.customMetrics));
}

function normalizeCustomMetrics(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((metric) => metric && typeof metric === "object")
    .map((metric) => ({
      id: String(metric.id || `metric-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`),
      label: String(metric.label || "").trim().slice(0, 28),
      value: String(metric.value || "").trim().slice(0, 18),
      note: String(metric.note || "").trim().slice(0, 36),
    }))
    .filter((metric) => metric.label && metric.value)
    .slice(0, maxCustomMetrics);
}

function filterItems(items, keys) {
  if (!state.query) return items;
  const query = state.query.toLowerCase();
  return items.filter((item) => keys.some((key) => String(item[key] || "").toLowerCase().includes(query)));
}

function riskClass(campaign) {
  if (campaign.risk === "high") return "danger";
  if (campaign.risk === "medium") return "warning";
  return "positive";
}

function campaignById(id) {
  return campaigns.find((campaign) => campaign.id === id) || campaigns[0];
}

function getSelectedCampaign() {
  return campaignById(state.selectedCampaignId);
}

function toast(message) {
  let node = document.querySelector(".toast");
  if (!node) {
    node = document.createElement("div");
    node.className = "toast";
    document.body.appendChild(node);
  }
  node.textContent = window.AppI18n?.translate(message) || message;
  node.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => node.classList.remove("show"), 1800);
}

function shorten(value) {
  return value.length > 42 ? `${value.slice(0, 42)}...` : value;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "module";
}

function readStoredJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value && typeof value === "object" ? value : fallback;
  } catch {
    return fallback;
  }
}

function stripHtml(value) {
  const div = document.createElement("div");
  div.innerHTML = value;
  return div.textContent.replace(/\s+/g, " ").trim();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

init();
