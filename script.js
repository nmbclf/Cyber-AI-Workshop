const FIELD_MAP = [
  { key: "employeeName", labels: ["员工名称", "AI员工", "名字", "名称"] },
  { key: "taskName", labels: ["任务名称", "工单名称", "项目名称"] },
  { key: "didWhat", labels: ["本轮做了什么", "做了什么", "工作内容"] },
  { key: "progress", labels: ["当前进度", "进度"] },
  { key: "outputs", labels: ["已产出结果", "产出结果", "已产出"] },
  { key: "nextStep", labels: ["下一步计划", "下一步", "后续计划"] },
  { key: "risk", labels: ["风险/阻塞", "风险", "阻塞"] },
  { key: "cost", labels: ["本轮成本（token，可选）", "本轮成本", "token", "tokens", "成本"] },
  { key: "managerLine", labels: ["一句适合向上汇报的话", "适合向上汇报的一句话", "汇报一句话", "向上汇报"] },
];

const RECRUIT_FIELD_MAP = [
  { key: "employeeName", labels: ["员工名称", "AI员工", "名字", "名称"] },
  { key: "onboardAlias", labels: ["入职代号", "花名", "工牌花名", "代号"] },
  { key: "tool", labels: ["使用模型/工具", "模型/工具", "使用工具", "工具", "模型"] },
  { key: "role", labels: ["岗位定位", "岗位", "角色", "工种定位"] },
  { key: "status", labels: ["当前状态", "状态"] },
  { key: "taskName", labels: ["当前任务", "任务名称", "工单名称"] },
  { key: "lastOutput", labels: ["最近产出", "最近交付", "产出摘要", "已产出结果"] },
  { key: "waitLabel", labels: ["等待原因", "备注", "卡点", "等待说明"] },
  { key: "cost", labels: ["最近成本（token，可选）", "最近成本", "本轮成本（token，可选）", "本轮成本", "成本"] },
  { key: "pressure", labels: ["压力值", "压力"] },
];

function stripLightMarkdownToPlainText(text) {
  let t = String(text).replace(/\r\n/g, "\n");
  for (let i = 0; i < 4; i += 1) {
    t = t.replace(/\*\*([^*]*)\*\*/g, "$1");
  }
  t = t.replace(/\*([^*\n]+)\*/g, "$1");
  t = t.replace(/__([^_\n]*)__/g, "$1");
  t = t.replace(/_([^_\n]+)_/g, "$1");
  t = t.replace(/^#{1,6}\s+/gm, "");
  t = t.replace(/^\s*[-*+]\s+/gm, "");
  t = t.replace(/```[\s\S]*?```/g, "");
  t = t.replace(/`+/g, "");
  t = t.replace(/\*\*/g, "");
  t = t.replace(/[ \t]+/g, " ");
  t = t.replace(/\n{3,}/g, "\n\n").trim();
  return t;
}

function escapeHtmlForCard(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDeskCardHtml(text) {
  return escapeHtmlForCard(stripLightMarkdownToPlainText(text));
}

const ONBOARD_ALIAS_IN_NAME_RE =
  /[（(]\s*入职代号\s*[：:]\s*([^）)\n]+)\s*[）)]|[（(]\s*代号\s*[：:]\s*([^）)\n]+)\s*[）)]/;

function truncateDisplayPhrase(text, maxCodePoints = 6) {
  const t = String(text || "").trim();
  if (!t) {
    return "";
  }
  return Array.from(t).slice(0, maxCodePoints).join("");
}

function splitRecruitedDisplayName(rawName) {
  const raw = String(rawName || "").trim();
  if (!raw) {
    return { name: "", alias: "" };
  }
  const m = raw.match(ONBOARD_ALIAS_IN_NAME_RE);
  if (!m) {
    return { name: raw, alias: "" };
  }
  const alias = (m[1] || m[2] || "").trim();
  const name = raw.replace(ONBOARD_ALIAS_IN_NAME_RE, "").trim();
  return { name, alias };
}

function formatEmployeeDeskTitle(employee) {
  const base = stripLightMarkdownToPlainText(employee.name || "");
  const alias = truncateDisplayPhrase(stripLightMarkdownToPlainText(employee.onboardAlias || ""), 6);
  if (alias) {
    return `${base}（代号：${alias}）`;
  }
  return base;
}

const AVATAR_PATTERNS = {
  longHair: [
    "000111111000",
    "001111111100",
    "011122221110",
    "011222222110",
    "011222222110",
    "011222222110",
    "011222222110",
    "002333333200",
    "023333333320",
    "023333333320",
    "002333333200",
    "000333333000",
    "000334433000",
    "000334433000",
    "000024420000",
    "000024420000",
    "000054450000",
    "000500005000",
  ],
  vestGuy: [
    "000111111000",
    "001111111100",
    "001122221100",
    "011222222110",
    "011222222110",
    "001222222100",
    "002833338200",
    "028333333820",
    "028333333820",
    "002833338200",
    "002833338200",
    "000334433000",
    "000334433000",
    "000442244000",
    "000442244000",
    "000442244000",
    "000542245000",
    "000500005000",
  ],
  bobHair: [
    "000111111000",
    "001111111100",
    "011122221110",
    "011222222110",
    "011222222110",
    "001222222100",
    "002333333200",
    "023333333320",
    "023333333320",
    "002333333200",
    "000333333000",
    "000333333000",
    "000444444000",
    "000442244000",
    "000442244000",
    "000442244000",
    "000542245000",
    "000500005000",
  ],
  suitTie: [
    "000111111000",
    "001111111100",
    "001122221100",
    "011222222110",
    "011222222110",
    "001222222100",
    "002333333200",
    "023339933320",
    "023333333320",
    "002338833200",
    "002333333200",
    "000334433000",
    "000334433000",
    "000442244000",
    "000442244000",
    "000442244000",
    "000542245000",
    "000500005000",
  ],
};

const DEFAULT_AVATAR_COLORS = {
  "6": "#0f1318",
  "7": "#f4a4c1",
  "8": "#f5f7fb",
  "9": "#e64f62",
};

const AVATAR_EXPRESSIONS = {
  typing: [
    [3, 4, "6"], [3, 7, "6"],
    [5, 5, "7"], [5, 6, "7"],
  ],
  waiting: [
    [3, 4, "6"], [4, 7, "6"],
    [5, 4, "7"], [5, 5, "7"], [5, 6, "7"], [5, 7, "7"],
  ],
  review: [
    [3, 4, "6"], [3, 5, "6"], [3, 7, "6"], [3, 8, "6"],
    [5, 5, "7"], [5, 6, "7"],
  ],
  done: [
    [3, 4, "6"], [3, 7, "6"],
    [5, 4, "8"], [5, 5, "8"], [5, 6, "8"], [5, 7, "8"],
  ],
  idle: [
    [3, 4, "6"], [3, 7, "6"],
    [5, 5, "7"], [5, 6, "7"],
  ],
};

const employees = [
  {
    id: "claude-intern",
    name: "Claude实习生",
    tool: "Claude",
    status: "waiting",
    role: "Bug 排查员",
    pressure: "高",
    loyalty: "70%",
    energy: "82%",
    waitLabel: "等你追问复现条件",
    taskName: "排查登录偶现 bug",
    waitingSince: Date.now() - 42 * 60 * 1000,
    lastOutput: "问题已收敛到登录态链路，但复现条件还不稳。",
    lastCost: 12800,
    avatar: {
      pattern: "longHair",
      colors: {
        "1": "#5c3b2f",
        "2": "#ffd2b2",
        "3": "#eef2f7",
        "4": "#2b2530",
        "5": "#0a0b0f",
      },
    },
  },
  {
    id: "cursor-outsourcing",
    name: "Cursor外包组",
    tool: "Cursor",
    status: "typing",
    role: "前端外包",
    pressure: "中",
    loyalty: "58%",
    energy: "66%",
    waitLabel: "正在补验收描述",
    taskName: "补搜索页验收点",
    waitingSince: Date.now() - 18 * 60 * 1000,
    lastOutput: "列表空态和异常态还没补验收标准。",
    lastCost: 5400,
    avatar: {
      pattern: "vestGuy",
      colors: {
        "1": "#a27a52",
        "2": "#ffd1af",
        "3": "#111318",
        "4": "#7f9fbe",
        "5": "#08090c",
        "8": "#f3f6fb",
      },
    },
  },
  {
    id: "gpt-consultant",
    name: "GPT顾问",
    tool: "ChatGPT",
    status: "review",
    role: "文档顾问",
    pressure: "中高",
    loyalty: "63%",
    energy: "73%",
    waitLabel: "等你决定是否继续投入预算",
    taskName: "整理接口联调说明",
    waitingSince: Date.now() - 7 * 60 * 1000,
    lastOutput: "联调顺序和关键字段已初步成稿。",
    lastCost: 30200,
    avatar: {
      pattern: "bobHair",
      colors: {
        "1": "#fff19c",
        "2": "#ffd1b0",
        "3": "#0c7649",
        "4": "#434f87",
        "5": "#090a0d",
      },
    },
  },
  {
    id: "claude-reviewer",
    name: "Claude审稿员",
    tool: "Claude",
    status: "idle",
    role: "审查与复核",
    pressure: "低",
    loyalty: "76%",
    energy: "91%",
    waitLabel: "还没轮到他挨问",
    taskName: "等待派工",
    waitingSince: Date.now() - 5 * 60 * 1000,
    lastOutput: "暂无新指令，处于待命状态。",
    lastCost: null,
    avatar: {
      pattern: "suitTie",
      colors: {
        "1": "#3f281f",
        "2": "#ffd0ae",
        "3": "#262129",
        "4": "#4b4a50",
        "5": "#240607",
        "8": "#f3f5fb",
        "9": "#f04b61",
      },
    },
  },
];

const EXAMPLE_RECORD = `员工名称：Claude实习生
任务名称：排查登录偶现 bug
本轮做了什么：对登录链路进行了逐步排查，重点检查了记住登录态、token 刷新和异常提示逻辑。
当前进度：已把问题范围初步收敛到登录态持久化相关逻辑。
已产出结果：整理出 3 条可能的触发条件，并形成一段可同步的排查结论。
下一步计划：继续验证 token 刷新相关场景，并补充复现步骤。
风险/阻塞：缺少稳定复现路径，验证时间可能拉长。
本轮成本（token，可选）：12800
一句适合向上汇报的话：当前已完成问题范围收敛，后续将围绕登录态链路做定向验证。`;

const EXAMPLE_RECRUIT_RECORD = `员工名称：Gemini外聘顾问
入职代号：原型手
使用模型/工具：Gemini
岗位定位：原型设计师
当前状态：等待中
当前任务：补仪表盘原型稿
最近产出：已整理首页、统计区和操作区的低保真方案。
等待原因：等你确认视觉方向后继续细化。
最近成本（token，可选）：8600
压力值：中`;

const MODEL_CONFIG_KEY = "cyber-workshop-model-config";
const LOCAL_FX_ASSET_PATHS = {};

/** BadClaude 未加载时的 SVG 跟随光标（仅回退） */
const WHIP_FOLLOWER_VECTOR_URL = "./assets/generated-effects/whip-idle.svg";

const WHIP_CURSOR_HOTSPOT = { x: 32, y: 96 };
const CRY_OVERLAY_PRESETS = {
  "claude-intern": { left: "93px", top: "77px", scale: 1, mouthWidth: "18px" },
  "cursor-outsourcing": { left: "95px", top: "78px", scale: 0.98, mouthWidth: "16px" },
  "gpt-consultant": { left: "92px", top: "76px", scale: 1, mouthWidth: "17px" },
  "claude-reviewer": { left: "94px", top: "76px", scale: 0.98, mouthWidth: "16px" },
};
const PROVIDER_PRESETS = {
  custom: { label: "自定义", baseUrl: "", model: "" },
  zhipu: {
    label: "智谱 GLM",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    model: "glm-4-flash",
  },
  openai: { label: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4.1-mini" },
  openrouter: { label: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", model: "openai/gpt-4.1-mini" },
  siliconflow: { label: "硅基流动", baseUrl: "https://api.siliconflow.cn/v1", model: "Qwen/Qwen2.5-72B-Instruct" },
};
const CHARACTER_ASSIGNMENT_KEY = "cyber-workshop-character-assignments";
const CHARACTER_PRESETS = [
  {
    id: "claude-intern-chibi",
    frames: [
      "./assets/generated-characters/claude-intern-chibi-frame1-transparent.png",
      "./assets/generated-characters/claude-intern-chibi-frame2-transparent.png",
      "./assets/generated-characters/claude-intern-chibi-frame3-transparent.png",
    ],
  },
  {
    id: "cursor-outsourcing-chibi",
    frames: [
      "./assets/generated-characters/cursor-outsourcing-chibi-frame1-transparent.png",
      "./assets/generated-characters/cursor-outsourcing-chibi-frame2-transparent.png",
      "./assets/generated-characters/cursor-outsourcing-chibi-frame1-transparent.png",
    ],
  },
  {
    id: "gpt-consultant-chibi",
    frames: [
      "./assets/generated-characters/gpt-consultant-chibi-frame1-transparent.png",
      "./assets/generated-characters/gpt-consultant-chibi-frame2-transparent.png",
      "./assets/generated-characters/gpt-consultant-chibi-frame3-transparent.png",
    ],
  },
  {
    id: "claude-reviewer-chibi",
    frames: [
      "./assets/generated-characters/claude-reviewer-chibi-frame1-transparent.png",
      "./assets/generated-characters/claude-reviewer-chibi-frame1-transparent.png",
      "./assets/generated-characters/claude-reviewer-chibi-frame1-transparent.png",
    ],
  },
  {
    id: "studio-spare-chibi",
    frames: [
      "./assets/generated-characters/studio-spare-chibi-frame1-transparent.png",
      "./assets/generated-characters/studio-spare-chibi-frame2-transparent.png",
      "./assets/generated-characters/studio-spare-chibi-frame3-transparent.png",
    ],
  },
];
const DEFAULT_CHARACTER_ASSIGNMENTS = {
  "claude-intern": "claude-intern-chibi",
  "cursor-outsourcing": "cursor-outsourcing-chibi",
  "gpt-consultant": "gpt-consultant-chibi",
  "claude-reviewer": "claude-reviewer-chibi",
};

const studioFloorEl = document.querySelector("#studio-floor");
const employeeCountEl = document.querySelector("#employee-count");
const recentCostTotalEl = document.querySelector("#recent-cost-total");
const averageWaitEl = document.querySelector("#average-wait");
const disciplineCountEl = document.querySelector("#discipline-count");
const openConfigBtn = document.querySelector("#open-config-btn");
const recruitEmployeeBtn = document.querySelector("#recruit-employee-btn");
const openSummaryBtn = document.querySelector("#open-summary-btn");
const auditModalEl = document.querySelector("#audit-modal");
const configModalEl = document.querySelector("#config-modal");
const recruitModalEl = document.querySelector("#recruit-modal");
const summaryModalEl = document.querySelector("#summary-modal");
const closeAuditModalBtn = document.querySelector("#close-audit-modal-btn");
const closeConfigModalBtn = document.querySelector("#close-config-modal-btn");
const closeRecruitModalBtn = document.querySelector("#close-recruit-modal-btn");
const closeSummaryModalBtn = document.querySelector("#close-summary-modal-btn");
const promptPreviewEl = document.querySelector("#prompt-preview");
const recruitPromptPreviewEl = document.querySelector("#recruit-prompt-preview");
const modelProviderEl = document.querySelector("#model-provider");
const modelBaseUrlEl = document.querySelector("#model-base-url");
const modelNameEl = document.querySelector("#model-name");
const modelApiKeyEl = document.querySelector("#model-api-key");
const modelTemperatureEl = document.querySelector("#model-temperature");
const modelConfigStatusEl = document.querySelector("#model-config-status");
const saveModelConfigBtn = document.querySelector("#save-model-config-btn");
const testModelConfigBtn = document.querySelector("#test-model-config-btn");
const inputEl = document.querySelector("#record-input");
const launchAuditBtn = document.querySelector("#launch-audit-btn");
const copyTemplateBtn = document.querySelector("#copy-template-btn");
const fillExampleBtn = document.querySelector("#fill-example-btn");
const clearBtn = document.querySelector("#clear-btn");
const generateBtn = document.querySelector("#generate-btn");
const recruitInputEl = document.querySelector("#recruit-record-input");
const copyRecruitTemplateBtn = document.querySelector("#copy-recruit-template-btn");
const fillRecruitExampleBtn = document.querySelector("#fill-recruit-example-btn");
const clearRecruitBtn = document.querySelector("#clear-recruit-btn");
const saveRecruitBtn = document.querySelector("#save-recruit-btn");
const generateSummaryBtn = document.querySelector("#generate-summary-btn");
const summaryOutputEl = document.querySelector("#summary-output");
const impactLayerEl = document.querySelector("#impact-layer");
const badclaudeWhipCanvasEl = document.querySelector("#badclaude-whip-canvas");
const whipCursorFollowerEl = document.querySelector("#whip-cursor-follower");
const whipCursorFollowerImgEl = document.querySelector("#whip-cursor-follower-img");
let badclaudeWhipReady = false;
const resultPanel = document.querySelector("#result-panel");
const costValueEl = document.querySelector("#cost-value");
const costRatingEl = document.querySelector("#cost-rating");
const roiCommentEl = document.querySelector("#roi-comment");
const summaryListEl = document.querySelector("#summary-list");
const employeeHeadingEl = document.querySelector("#employee-heading");
const reportTitleEl = document.querySelector("#report-title");
const reportOutputEl = document.querySelector("#report-output");
let whipModeEnabled = true;
let generatedFxAssets = {};
let whipCursorMoveRaf = 0;
let whipCursorClientX = 0;
let whipCursorClientY = 0;

employees.forEach(ensureEmployeeRuntimeDefaults);

let selectedEmployeeId = employees[0].id;

function normalizeLabel(label) {
  return label.replace(/\s+/g, "").replace(/[：:]/g, "");
}

function setStatus(_message) {
  // 底部状态栏已移除，保留空实现以兼容原有流程。
}

function getSelectedEmployee() {
  return employees.find((employee) => employee.id === selectedEmployeeId) || employees[0] || null;
}

function ensureEmployeeRuntimeDefaults(employee) {
  if (typeof employee.disciplineCount !== "number") {
    employee.disciplineCount = 0;
  }
  if (typeof employee.whipBoostUntil !== "number") {
    employee.whipBoostUntil = 0;
  }
  if (employee.onboardAlias == null) {
    employee.onboardAlias = "";
  }
  const split = splitRecruitedDisplayName(String(employee.name || "").trim());
  if (split.alias && !String(employee.onboardAlias || "").trim()) {
    employee.name = stripLightMarkdownToPlainText(split.name);
    employee.onboardAlias = truncateDisplayPhrase(stripLightMarkdownToPlainText(split.alias), 6);
  }
  return employee;
}

function hasGeneratedFxAssets() {
  return Boolean(generatedFxAssets.hitFaceUrl && generatedFxAssets.whipFrameAUrl && generatedFxAssets.whipFrameBUrl);
}

function probeLocalFxAssets() {
  const checks = Object.entries(LOCAL_FX_ASSET_PATHS).map(([key, path]) =>
    new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve([key, path]);
      image.onerror = () => resolve(null);
      image.src = path;
    }),
  );

  Promise.all(checks).then((results) => {
    const assets = results.filter(Boolean).reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {});

    generatedFxAssets = assets;
    syncWhipCursorFollowerImage();
    renderAll();
  });
}

function syncWhipCursorFollowerImage() {
  if (!whipCursorFollowerImgEl) {
    return;
  }
  const src = WHIP_FOLLOWER_VECTOR_URL;
  if (whipCursorFollowerImgEl.getAttribute("src") !== src) {
    whipCursorFollowerImgEl.setAttribute("src", src);
  }
}

function applyWhipCursorFollowerPosition() {
  whipCursorMoveRaf = 0;
  if (badclaudeWhipReady || !whipCursorFollowerEl || !whipModeEnabled || document.body.classList.contains("modal-open")) {
    return;
  }
  whipCursorFollowerEl.style.transform = `translate3d(${whipCursorClientX - WHIP_CURSOR_HOTSPOT.x}px, ${whipCursorClientY - WHIP_CURSOR_HOTSPOT.y}px, 0)`;
}

function onWhipPointerMove(event) {
  if (!whipModeEnabled || document.body.classList.contains("modal-open")) {
    return;
  }
  if (badclaudeWhipReady && typeof BadClaudeWhip !== "undefined") {
    BadClaudeWhip.setMouse(event.clientX, event.clientY);
    if (BadClaudeWhip.isActive() && !BadClaudeWhip.hasWhip()) {
      BadClaudeWhip.spawnAt(event.clientX, event.clientY);
    }
    return;
  }
  whipCursorClientX = event.clientX;
  whipCursorClientY = event.clientY;
  whipCursorFollowerEl?.classList.add("is-tracking");
  if (!whipCursorMoveRaf) {
    whipCursorMoveRaf = window.requestAnimationFrame(applyWhipCursorFollowerPosition);
  }
}

function removeEmployee(employeeId) {
  const index = employees.findIndex((employee) => employee.id === employeeId);
  if (index === -1) {
    return;
  }

  employees.splice(index, 1);
  if (selectedEmployeeId === employeeId) {
    selectedEmployeeId = employees[0]?.id || "";
  }
}

function createRecruitPrompt() {
  return `你现在是一名准备入职赛博工作室的 AI 员工，按下列字段逐项回答。全程简洁：每项一两行以内，不要 Markdown、不要套话、不要长段落。

员工名称：仅 2～6 字的称呼（如 Auto），不要带括号或副标题。
入职代号：再写 2～4 字的工牌花名（如 逻辑员），越短越好。
使用模型/工具：一行写产品名即可。
岗位定位：不超过 12 个字的一句话。
当前状态：
当前任务：
最近产出：
等待原因：
最近成本（token，可选）：
压力值：`;
}

function parseStructuredFields(rawText, fieldMap) {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed = {};
  let currentKey = null;

  lines.forEach((line) => {
    const cleaned = line.replace(/[：:]/, ":");
    const match = cleaned.match(/^([^:]+):(.*)$/);
    if (match) {
      const rawLabel = normalizeLabel(match[1]);
      const entry = fieldMap.find((item) =>
        item.labels.some((label) => normalizeLabel(label) === rawLabel),
      );
      if (entry) {
        currentKey = entry.key;
        parsed[currentKey] = match[2].trim();
        return;
      }
    }

    if (currentKey) {
      parsed[currentKey] = `${parsed[currentKey] || ""}\n${line}`.trim();
    }
  });

  return parsed;
}

function normalizeRecruitStatus(statusText = "") {
  const normalized = statusText.replace(/\s+/g, "");
  if (normalized.includes("打字")) {
    return "typing";
  }
  if (normalized.includes("等待")) {
    return "waiting";
  }
  if (normalized.includes("复审") || normalized.includes("审核")) {
    return "review";
  }
  if (normalized.includes("完成") || normalized.includes("回话")) {
    return "done";
  }
  return "idle";
}

function createEmployeeId(name) {
  const slug = (name || "new-employee")
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "employee"}-${Date.now().toString(36)}`;
}

function createAvatarSeed() {
  const source = employees[Math.floor(Math.random() * employees.length)] || employees[0];
  return source?.avatar
    ? JSON.parse(JSON.stringify(source.avatar))
    : {
        pattern: "suitTie",
        colors: {
          "1": "#3f281f",
          "2": "#ffd0ae",
          "3": "#262129",
          "4": "#4b4a50",
          "5": "#240607",
          "8": "#f3f5fb",
          "9": "#f04b61",
        },
      };
}

function loadCharacterAssignments() {
  try {
    const raw = localStorage.getItem(CHARACTER_ASSIGNMENT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    return {};
  }
}

function saveCharacterAssignments(assignments) {
  localStorage.setItem(CHARACTER_ASSIGNMENT_KEY, JSON.stringify(assignments));
}

function pickRandomCharacterPresetId() {
  const randomIndex = Math.floor(Math.random() * CHARACTER_PRESETS.length);
  return CHARACTER_PRESETS[randomIndex]?.id || CHARACTER_PRESETS[0].id;
}

function getCharacterPresetById(presetId) {
  return CHARACTER_PRESETS.find((preset) => preset.id === presetId) || CHARACTER_PRESETS[0];
}

function assignCharacterPresetToEmployee(employee, assignments = loadCharacterAssignments()) {
  const presetId = DEFAULT_CHARACTER_ASSIGNMENTS[employee.id] || assignments[employee.id] || pickRandomCharacterPresetId();
  assignments[employee.id] = presetId;
  employee.characterFrames = getCharacterPresetById(presetId).frames;
  return assignments;
}

function applyCharacterPresetsToEmployees() {
  let assignments = { ...loadCharacterAssignments() };

  employees.forEach((employee) => {
    assignments = assignCharacterPresetToEmployee(employee, assignments);
  });

  saveCharacterAssignments(assignments);
}

function syncModalState() {
  const hasOpenModal =
    (auditModalEl && !auditModalEl.classList.contains("hidden")) ||
    (configModalEl && !configModalEl.classList.contains("hidden")) ||
    (recruitModalEl && !recruitModalEl.classList.contains("hidden")) ||
    (summaryModalEl && !summaryModalEl.classList.contains("hidden"));
  document.body.classList.toggle("modal-open", hasOpenModal);
}

function closeModal(modalEl) {
  if (!modalEl) {
    return;
  }
  modalEl.classList.add("hidden");
  syncModalState();
}

function openModal(modalEl) {
  if (!modalEl) {
    return;
  }
  [auditModalEl, configModalEl, recruitModalEl, summaryModalEl].forEach((item) => {
    if (item && item !== modalEl) {
      item.classList.add("hidden");
    }
  });
  modalEl.classList.remove("hidden");
  syncModalState();
}

function openAuditModal(selectPrompt = false) {
  openModal(auditModalEl);
  if (selectPrompt) {
    requestAnimationFrame(() => {
      promptPreviewEl.focus();
      promptPreviewEl.select();
    });
  }
}

function openConfigModal() {
  openModal(configModalEl);
}

function openRecruitModal(selectPrompt = false) {
  openModal(recruitModalEl);
  if (selectPrompt) {
    requestAnimationFrame(() => {
      recruitPromptPreviewEl.focus();
      recruitPromptPreviewEl.select();
    });
  }
}

function openSummaryModal() {
  openModal(summaryModalEl);
}

function formatDuration(waitingSince) {
  const diffMinutes = Math.max(1, Math.floor((Date.now() - waitingSince) / 60000));
  if (diffMinutes >= 60) {
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return minutes ? `${hours} 小时 ${minutes} 分钟` : `${hours} 小时`;
  }
  return `${diffMinutes} 分钟`;
}

function formatCost(cost) {
  return cost ? `${cost.toLocaleString("zh-CN")} token` : "未录入";
}

function getStatusMeta(status) {
  switch (status) {
    case "typing":
      return { label: "打字中", className: "review" };
    case "waiting":
      return { label: "等待中", className: "waiting" };
    case "review":
      return { label: "待复审", className: "review" };
    case "done":
      return { label: "刚回话", className: "done" };
    default:
      return { label: "待命", className: "idle" };
  }
}

function createPrompt(employee) {
  return `请基于你刚刚这一轮真实工作内容，按下列字段输出。每项务必简短（一两句），客观陈述，不要 Markdown、不要编造未发生的结果。

员工名称：${employee.name}
任务名称：${employee.taskName}
本轮做了什么：
当前进度：
已产出结果：
下一步计划：
风险/阻塞：
本轮成本（token，可选）：
一句适合向上汇报的话：`;
}

function getDefaultModelConfig() {
  const z = PROVIDER_PRESETS.zhipu;
  return {
    provider: "zhipu",
    baseUrl: z.baseUrl,
    model: z.model,
    apiKey: "",
    temperature: "0.6",
  };
}

function loadModelConfig() {
  try {
    const raw = localStorage.getItem(MODEL_CONFIG_KEY);
    if (!raw) {
      return getDefaultModelConfig();
    }
    return { ...getDefaultModelConfig(), ...JSON.parse(raw) };
  } catch (error) {
    return getDefaultModelConfig();
  }
}

function saveModelConfig(config) {
  localStorage.setItem(MODEL_CONFIG_KEY, JSON.stringify(config));
}

function getModelConfigFromInputs() {
  return {
    provider: modelProviderEl.value,
    baseUrl: modelBaseUrlEl.value.trim(),
    model: modelNameEl.value.trim(),
    apiKey: modelApiKeyEl.value.trim(),
    temperature: modelTemperatureEl.value.trim() || "0.6",
  };
}

function renderModelConfig() {
  const config = loadModelConfig();
  modelProviderEl.value = config.provider || "custom";
  modelBaseUrlEl.value = config.baseUrl;
  modelNameEl.value = config.model;
  modelApiKeyEl.value = config.apiKey;
  modelTemperatureEl.value = config.temperature;
  setModelStatus(config.apiKey && config.model && config.baseUrl ? "已配置" : "未配置");
  syncConfigStatusDot(config);
}

function setModelStatus(text, type = "") {
  modelConfigStatusEl.value = text;
  modelConfigStatusEl.classList.remove("status-ok", "status-error");
  if (type === "ok") {
    modelConfigStatusEl.classList.add("status-ok");
  }
  if (type === "error") {
    modelConfigStatusEl.classList.add("status-error");
  }
}

function syncConfigStatusDot(config = loadModelConfig()) {
  const dot = document.querySelector("#config-status-dot");
  if (!dot) {
    return;
  }

  dot.classList.remove("ok", "error");
  if (config.apiKey && config.model && config.baseUrl) {
    dot.classList.add("ok");
  }
}

function applyProviderPreset(providerKey, shouldOverwriteModel = false) {
  const preset = PROVIDER_PRESETS[providerKey];
  if (!preset) {
    return;
  }

  if (preset.baseUrl) {
    modelBaseUrlEl.value = preset.baseUrl;
  } else if (providerKey === "custom") {
    modelBaseUrlEl.value = "";
  }

  if (preset.model && (!modelNameEl.value.trim() || shouldOverwriteModel)) {
    modelNameEl.value = preset.model;
  } else if (providerKey === "custom" && shouldOverwriteModel) {
    modelNameEl.value = "";
  }
}

/** 智谱 OpenAI 兼容网关常见笔误：.../paas/v 少写 4 → 补成 .../paas/v4 */
function normalizeBigModelBaseUrl(baseUrl) {
  const t = baseUrl.trim().replace(/\/+$/, "");
  if (/open\.bigmodel\.cn\/api\/paas\/v$/i.test(t)) {
    return `${t}4`;
  }
  return t;
}

function getChatCompletionsEndpoint(baseUrl) {
  const trimmed = normalizeBigModelBaseUrl(baseUrl).replace(/\/+$/, "");
  return trimmed.endsWith("/chat/completions") ? trimmed : `${trimmed}/chat/completions`;
}

async function generateAuditReportWithModel(payload, costProfile, employee) {
  const config = loadModelConfig();
  if (!config.baseUrl || !config.model || !config.apiKey) {
    return null;
  }

  const endpoint = getChatCompletionsEndpoint(config.baseUrl);
  const temperature = Number(config.temperature || "0.6");
  const systemPrompt = [
    "你是一个赛博办公室里的老板审计助手。",
    "你要根据员工本轮真实工作记录，输出一份简洁但有戏感的审计结论。",
    "语气可以带一点老板视角，但不要胡编未发生的事实。",
    "输出请使用中文，保持清晰分段。",
  ].join(" ");

  const userPrompt = [
    `员工名称：${payload.employeeName}`,
    `工具：${employee.tool}`,
    `工种定位：${employee.role}`,
    `当前任务：${payload.taskName}`,
    `本轮做了什么：${payload.didWhat}`,
    `当前进度：${payload.progress}`,
    `已产出结果：${payload.outputs}`,
    `下一步计划：${payload.nextStep}`,
    `风险/阻塞：${payload.risk}`,
    `本轮成本：${costProfile.costLabel}`,
    `成本评级：${costProfile.rating}`,
    `ROI判断：${costProfile.roi}`,
    `向上汇报口径：${payload.managerLine || "未提供"}`,
    "",
    "请输出一份审计结论，结构为：",
    "1. 本轮动作概述",
    "2. 当前判断",
    "3. 成本审计",
    "4. 下一步建议",
  ].join("\n");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: Number.isFinite(temperature) ? temperature : 0.6,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`模型接口调用失败：${response.status}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

async function generateDailySummaryWithModel() {
  const config = loadModelConfig();
  if (!config.baseUrl || !config.model || !config.apiKey) {
    throw new Error("请先完成 API 配置");
  }

  const endpoint = getChatCompletionsEndpoint(config.baseUrl);
  const temperature = Math.min(Number(config.temperature || "0.6"), 0.35);
  const employeeLines = employees.map((employee, index) => {
    ensureEmployeeRuntimeDefaults(employee);
    return [
      `${index + 1}. 员工名称：${employee.name}`,
      `入职代号：${employee.onboardAlias || "无"}`,
      `工具：${employee.tool}`,
      `岗位：${employee.role}`,
      `任务：${employee.taskName}`,
      `最近产出：${employee.lastOutput}`,
      `最近成本：${formatCost(employee.lastCost)}`,
      `已激励次数：${employee.disciplineCount} 次`,
    ].join("\n");
  });

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: Number.isFinite(temperature) ? temperature : 0.35,
      messages: [
        {
          role: "system",
          content:
            "你是工作室日报生成器。输出必须是纯中文纯文本：严禁 Markdown（不要用 #、**、`-`、引用块、表格等）。不要写标题、日期、总体概览、价值点评、老板建议或套话。每位员工用一行或极短一段，只写「具体做了什么 / 交付了什么」；没有实质信息就写「无新产出」。",
        },
        {
          role: "user",
          content: [
            "以下是全部在职员工的最新工作情况：",
            "",
            employeeLines.join("\n\n"),
            "",
            "请只输出多行纯文本，每行格式：员工名：做了什么。不要任何其他段落。",
          ].join("\n"),
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`工作日报生成失败：${response.status}`);
  }

  const data = await response.json();
  const raw = data?.choices?.[0]?.message?.content?.trim() || "";
  return stripLightMarkdownToPlainText(raw);
}

async function testModelConnection(config) {
  if (!config.baseUrl || !config.model || !config.apiKey) {
    throw new Error("配置不完整");
  }

  const endpoint = getChatCompletionsEndpoint(config.baseUrl);
  const temperature = Number(config.temperature || "0.6");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: Number.isFinite(temperature) ? temperature : 0.6,
      max_tokens: 8,
      messages: [
        { role: "system", content: "你是一个连接测试助手。" },
        { role: "user", content: "请仅回复：连接成功" },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`连接失败：${response.status}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || "连接成功";
}

function createPixelAvatarMarkup(avatar, status) {
  const pattern = AVATAR_PATTERNS[avatar.pattern];
  const pixels = pattern.map((row) => row.split(""));
  const expression = AVATAR_EXPRESSIONS[status] || AVATAR_EXPRESSIONS.idle;
  const palette = { ...DEFAULT_AVATAR_COLORS, ...avatar.colors };

  expression.forEach(([row, col, code]) => {
    if (pixels[row]?.[col] && pixels[row][col] !== "0") {
      pixels[row][col] = code;
    }
  });

  return pixels
    .flat()
    .map((code) => {
      if (code === "0") {
        return '<span class="pixel empty"></span>';
      }
      return `<span class="pixel" style="background:${palette[code] || palette["5"]};"></span>`;
    })
    .join("");
}

function createTypingMarkup(status) {
  const idleClass = status === "idle" ? " idle" : "";
  return `
    <div class="typing-lines">
      <span class="typing-line${idleClass}"></span>
      <span class="typing-line${idleClass}"></span>
      <span class="typing-line${idleClass}"></span>
    </div>
  `;
}

function createCryOverlayMarkup(employee) {
  const preset = CRY_OVERLAY_PRESETS[employee.id] || { left: "94px", top: "77px", scale: 1, mouthWidth: "16px" };
  return `
    <div
      class="cry-overlay"
      aria-hidden="true"
      style="--cry-left:${preset.left};--cry-top:${preset.top};--cry-scale:${preset.scale};--cry-mouth-width:${preset.mouthWidth};"
    >
      <span class="cry-brow left"></span>
      <span class="cry-brow right"></span>
      <span class="cry-eye left"></span>
      <span class="cry-eye right"></span>
      <span class="cry-tear left"></span>
      <span class="cry-tear right"></span>
      <span class="cry-mouth"></span>
    </div>
  `;
}

function createCharacterMarkup(employee) {
  const boostedClass = employee.whipBoostUntil > Date.now() ? " boosted" : "";
  const cryOverlayMarkup = createCryOverlayMarkup(employee);
  if (Array.isArray(employee.characterFrames) && employee.characterFrames.length >= 3) {
    return `
      <div class="desk-character-stage" data-hit-target="${employee.id}">
        <div class="character-asset animated${boostedClass}">
          <img src="${employee.characterFrames[0]}" alt="${employee.name}" class="character-frame frame-a" />
          <img src="${employee.characterFrames[1]}" alt="${employee.name}" class="character-frame frame-b" />
          <img src="${employee.characterFrames[2]}" alt="${employee.name}" class="character-frame frame-c" />
        </div>
        ${cryOverlayMarkup}
      </div>
    `;
  }

  return `
    <div class="desk-character-stage" data-hit-target="${employee.id}">
      <div class="pixel-avatar${boostedClass}">${createPixelAvatarMarkup(employee.avatar, employee.status)}</div>
      ${cryOverlayMarkup}
    </div>
  `;
}

function renderOverview() {
  if (!employees.length) {
    employeeCountEl.textContent = "0";
    recentCostTotalEl.textContent = "0 token";
    averageWaitEl.textContent = "0 分钟";
    disciplineCountEl.textContent = "0 次";
    return;
  }

  const avgWait = Math.round(
    employees.reduce((sum, employee) => sum + (Date.now() - employee.waitingSince) / 60000, 0) / employees.length,
  );
  const recentCostTotal = employees.reduce((sum, employee) => sum + (employee.lastCost || 0), 0);
  const disciplineTotal = employees.reduce((sum, employee) => sum + (employee.disciplineCount || 0), 0);

  employeeCountEl.textContent = String(employees.length);
  recentCostTotalEl.textContent = `${recentCostTotal.toLocaleString("zh-CN")} token`;
  averageWaitEl.textContent = `${avgWait} 分钟`;
  disciplineCountEl.textContent = `${disciplineTotal} 次`;
}

function renderStudio() {
  studioFloorEl.innerHTML = "";

  if (!employees.length) {
    studioFloorEl.innerHTML = `
      <article class="desk-card">
        <div class="desk-card-head">
          <div>
            <h3 class="desk-title">工作室已清空</h3>
            <p class="desk-tool">没有在岗员工了，先去右上角重新招人。</p>
          </div>
        </div>
      </article>
    `;
    return;
  }

  employees.forEach((employee) => {
    ensureEmployeeRuntimeDefaults(employee);
    const card = document.createElement("article");
    card.className = `desk-card whip-target${employee.id === selectedEmployeeId ? " active" : ""}`;
    card.setAttribute("data-id", employee.id);
    card.innerHTML = `
      <div class="desk-card-head">
        <div>
          <h3 class="desk-title">${formatDeskCardHtml(formatEmployeeDeskTitle(employee))}</h3>
        </div>
        <div class="desk-card-actions">
          <button class="button danger" data-action="fire" data-id="${employee.id}">开除</button>
        </div>
      </div>
      <div class="desk-scene">
        ${createCharacterMarkup(employee)}
        <div class="desk-properties">
          <div class="desk-property">
            <span class="metric-label">当前任务</span>
            <strong>${formatDeskCardHtml(employee.taskName)}</strong>
          </div>
          <div class="desk-property">
            <span class="metric-label">等待时长</span>
            <strong>${formatDuration(employee.waitingSince)}</strong>
          </div>
          <div class="desk-property">
            <span class="metric-label">最近成本</span>
            <strong>${formatCost(employee.lastCost)}</strong>
          </div>
        </div>
      </div>
      <div class="desk-card-foot">
        <div>
          <p class="card-label">最近交付</p>
          <p class="desk-output">${formatDeskCardHtml(employee.lastOutput)}</p>
        </div>
        <button class="button primary" data-action="audit" data-id="${employee.id}">发起审问</button>
      </div>
    `;
    studioFloorEl.appendChild(card);
  });
}

function parseRecord(rawText, employeeDefaults) {
  const parsed = parseStructuredFields(rawText, FIELD_MAP);

  return {
    employeeName: stripLightMarkdownToPlainText(parsed.employeeName || employeeDefaults.name),
    taskName: stripLightMarkdownToPlainText(parsed.taskName || employeeDefaults.taskName),
    didWhat: stripLightMarkdownToPlainText(parsed.didWhat || "外部 AI 暂未提交明确工作内容。"),
    progress: stripLightMarkdownToPlainText(parsed.progress || "目前进度描述缺失，建议补充关键阶段。"),
    outputs: stripLightMarkdownToPlainText(parsed.outputs || "尚未提炼出可用产出，至少需要一句阶段成果。"),
    nextStep: stripLightMarkdownToPlainText(parsed.nextStep || "下一步计划未填写，建议要求员工补交行动项。"),
    risk: stripLightMarkdownToPlainText(parsed.risk || "未主动披露风险，可能存在瞒报嫌疑。"),
    cost: parsed.cost || "",
    managerLine: stripLightMarkdownToPlainText(parsed.managerLine || ""),
  };
}

function parseRecruitRecord(rawText) {
  const parsed = parseStructuredFields(rawText, RECRUIT_FIELD_MAP);
  const rawName = parsed.employeeName || "新员工";
  const split = splitRecruitedDisplayName(String(rawName).trim());
  const fromAliasField = stripLightMarkdownToPlainText(parsed.onboardAlias || "");
  const mergedAlias = truncateDisplayPhrase(fromAliasField || split.alias, 6);
  const employeeName = stripLightMarkdownToPlainText(split.name || String(rawName).trim() || "新员工");
  return {
    employeeName,
    onboardAlias: mergedAlias,
    tool: stripLightMarkdownToPlainText(parsed.tool || "未注明"),
    role: stripLightMarkdownToPlainText(parsed.role || "待定岗位"),
    status: normalizeRecruitStatus(stripLightMarkdownToPlainText(parsed.status || "")),
    taskName: stripLightMarkdownToPlainText(parsed.taskName || "等待派工"),
    lastOutput: stripLightMarkdownToPlainText(
      parsed.lastOutput || "刚完成入职登记，暂时还没有交付记录。"
    ),
    waitLabel: stripLightMarkdownToPlainText(parsed.waitLabel || "已入职，等待你安排第一项任务。"),
    cost: parsed.cost || "",
    pressure: stripLightMarkdownToPlainText(parsed.pressure || "中"),
  };
}

function createRecruitEmployee(payload) {
  const employee = ensureEmployeeRuntimeDefaults({
    id: createEmployeeId(payload.employeeName),
    name: payload.employeeName,
    onboardAlias: payload.onboardAlias || "",
    tool: payload.tool,
    status: payload.status,
    role: payload.role,
    pressure: payload.pressure,
    loyalty: "60%",
    energy: "80%",
    waitLabel: payload.waitLabel,
    taskName: payload.taskName,
    waitingSince: Date.now(),
    lastOutput: payload.lastOutput,
    lastCost: extractNumericCost(payload.cost),
    avatar: createAvatarSeed(),
  });

  const assignments = assignCharacterPresetToEmployee(employee, { ...loadCharacterAssignments() });
  saveCharacterAssignments(assignments);
  return employee;
}

function extractNumericCost(costText) {
  const digits = costText.replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
}

function getCostProfile(costValue, payload) {
  const completenessScore = [
    payload.didWhat,
    payload.progress,
    payload.outputs,
    payload.nextStep,
    payload.risk,
    payload.managerLine,
  ].filter((item) => item && !item.includes("未填写") && !item.includes("缺失")).length;

  if (!costValue) {
    return {
      costLabel: "成本未披露",
      rating: "隐形外包",
      roi: "这位员工没报成本，只能先按高风险沟通对象处理。",
    };
  }

  let rating = "正常消耗";
  if (costValue <= 5000) {
    rating = "节俭型员工";
  } else if (costValue > 15000 && costValue <= 30000) {
    rating = "高燃烧模式";
  } else if (costValue > 30000) {
    rating = "预算黑洞";
  }

  let roi = "本轮投入与产出基本匹配，可以继续观察。";
  if (costValue <= 5000 && completenessScore >= 5) {
    roi = "低成本还能交点真东西，暂时值得继续派活。";
  } else if (costValue > 15000 && completenessScore < 5) {
    roi = "成本偏高，但当前交付还不够扎实，建议继续追问细节。";
  } else if (costValue > 30000) {
    roi = "预算烧得很响，先盯紧下一步是否真的可执行。";
  }

  return {
    costLabel: `${costValue.toLocaleString("zh-CN")} token`,
    rating,
    roi,
  };
}

function createSummary(payload) {
  return [
    `已完成：${payload.didWhat}`,
    `当前进度：${payload.progress}`,
    `已产出：${payload.outputs}`,
    `下一步：${payload.nextStep}`,
    `风险：${payload.risk}`,
  ];
}

function buildAuditReport(payload, costProfile) {
  const managerLine = payload.managerLine || `当前围绕${payload.taskName}完成了阶段推进，建议继续沿着已收敛的方向执行。`;

  return [
    `【审计对象】${payload.employeeName}`,
    `【当前任务】${payload.taskName}`,
    "",
    `一、员工本轮实际动作`,
    `${payload.didWhat}`,
    "",
    `二、当前阶段判断`,
    `${payload.progress}`,
    "",
    `三、可见产出`,
    `${payload.outputs}`,
    "",
    `四、下一步安排`,
    `${payload.nextStep}`,
    "",
    `五、风险披露`,
    `${payload.risk}`,
    "",
    `六、成本审计`,
    `本轮成本：${costProfile.costLabel}`,
    `成本评级：${costProfile.rating}`,
    `ROI 判断：${costProfile.roi}`,
    "",
    `七、对上汇报口径`,
    `${managerLine}`,
  ].join("\n");
}

function renderSummary(summaryItems) {
  summaryListEl.innerHTML = "";
  summaryItems.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    summaryListEl.appendChild(li);
  });
}

function applyAuditPayloadNameToEmployee(employee, rawEmployeeName) {
  const stripped = stripLightMarkdownToPlainText(rawEmployeeName);
  const split = splitRecruitedDisplayName(stripped);
  if (split.alias) {
    employee.name = stripLightMarkdownToPlainText(split.name) || stripped;
    employee.onboardAlias = truncateDisplayPhrase(stripLightMarkdownToPlainText(split.alias), 6);
  } else {
    employee.name = stripped;
  }
}

function renderAuditResult(payload, customReportText) {
  const costValue = extractNumericCost(payload.cost);
  const costProfile = getCostProfile(costValue, payload);
  const employee = getSelectedEmployee();

  costValueEl.textContent = costProfile.costLabel;
  costRatingEl.textContent = costProfile.rating;
  roiCommentEl.textContent = costProfile.roi;
  employeeHeadingEl.textContent = `${payload.employeeName} 本轮审计`;
  reportTitleEl.textContent = `${payload.taskName} 工位审计结果`;
  renderSummary(createSummary(payload));
  reportOutputEl.value = customReportText || buildAuditReport(payload, costProfile);
  resultPanel.classList.remove("hidden");

  applyAuditPayloadNameToEmployee(employee, payload.employeeName);
  employee.taskName = payload.taskName;
  employee.lastOutput = payload.outputs;
  employee.lastCost = costValue;
  employee.waitingSince = Date.now();
  employee.status = costValue && costValue > 15000 ? "review" : "typing";
  employee.waitLabel = payload.nextStep;

  renderAll();
  setStatus(`状态：已收录 ${payload.employeeName} 的最新回复，并回写到工作室工位。`);
}

async function copyText(value, successMessage) {
  try {
    await navigator.clipboard.writeText(value);
    setStatus(successMessage);
  } catch (error) {
    const fallbackInput = document.createElement("textarea");
    fallbackInput.value = value;
    fallbackInput.setAttribute("readonly", "true");
    fallbackInput.style.position = "absolute";
    fallbackInput.style.left = "-9999px";
    document.body.appendChild(fallbackInput);
    fallbackInput.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(fallbackInput);
    setStatus(copied ? successMessage : "复制失败，请手动复制。");
  }
}

function selectEmployee(employeeId, focusPrompt = false) {
  selectedEmployeeId = employeeId;
  renderAll();
  if (focusPrompt) {
    openAuditModal(false);
  }
}

function renderAll() {
  renderOverview();
  renderStudio();
  const employee = getSelectedEmployee();
  document.body.classList.toggle("whip-mode", whipModeEnabled);
  if (!whipModeEnabled) {
    whipCursorFollowerEl?.classList.remove("is-tracking");
    whipCursorMoveRaf = 0;
  }
  if (badclaudeWhipReady && typeof BadClaudeWhip !== "undefined") {
    BadClaudeWhip.setActive(whipModeEnabled && !document.body.classList.contains("modal-open"));
  }
  if (!badclaudeWhipReady) {
    syncWhipCursorFollowerImage();
  }
  if (!employee) {
    promptPreviewEl.value = "";
    recruitPromptPreviewEl.value = createRecruitPrompt();
    inputEl.placeholder = "先招募员工，再录入工作记录...";
    renderModelConfig();
    return;
  }
  promptPreviewEl.value = createPrompt(employee);
  recruitPromptPreviewEl.value = createRecruitPrompt();
  inputEl.placeholder = `把 ${employee.name} 在外部 AI 的回复粘贴到这里...`;
  renderModelConfig();
}

function playWhipSwipe(clientX, clientY) {
  if (badclaudeWhipReady && typeof BadClaudeWhip !== "undefined") {
    BadClaudeWhip.spawnAt(clientX, clientY);
    BadClaudeWhip.forceCrack();
    return;
  }
  const swipe = document.createElement("div");
  swipe.className = "whip-swipe play";
  swipe.innerHTML = '<span class="whip-frame frame-a"></span><span class="whip-frame frame-b"></span>';
  swipe.style.left = `${clientX}px`;
  swipe.style.top = `${clientY}px`;
  impactLayerEl.appendChild(swipe);
  window.setTimeout(() => swipe.remove(), 180);
}

function triggerScreenShake() {
  document.body.classList.remove("screen-shake");
  void document.body.offsetWidth;
  document.body.classList.add("screen-shake");
  window.setTimeout(() => document.body.classList.remove("screen-shake"), 320);
}

function getEmployeeById(employeeId) {
  return employees.find((employee) => employee.id === employeeId) || null;
}

function applyWhipHit(employeeId, stageEl) {
  const employee = getEmployeeById(employeeId);
  if (!employee || !stageEl) {
    return;
  }

  ensureEmployeeRuntimeDefaults(employee);
  employee.disciplineCount += 1;
  employee.whipBoostUntil = Math.max(employee.whipBoostUntil, Date.now()) + 5000;
  stageEl.classList.remove("hit");
  void stageEl.offsetWidth;
  stageEl.classList.add("hit");
  window.setTimeout(() => {
    stageEl.classList.remove("hit");
    renderAll();
  }, 260);
  renderOverview();
}

function handleWhipAction(event) {
  if (!whipModeEnabled) {
    return false;
  }

  if (document.body.classList.contains("modal-open")) {
    return false;
  }

  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (
    target.closest(".modal-window") ||
    target.closest("button") ||
    target.closest("textarea") ||
    target.closest("input") ||
    target.closest("select") ||
    target.closest("label") ||
    target.closest(".hero-actions")
  ) {
    return false;
  }

  event.preventDefault();
  event.stopPropagation();
  playWhipSwipe(event.clientX, event.clientY);
  triggerScreenShake();

  const stageEl = target.closest("[data-hit-target]");
  if (stageEl instanceof HTMLElement) {
    applyWhipHit(stageEl.dataset.hitTarget, stageEl);
  }

  return true;
}

document.addEventListener("click", (event) => {
  handleWhipAction(event);
}, true);

studioFloorEl.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const employeeId = target.dataset.id || target.closest("[data-id]")?.dataset.id;
  const action = target.dataset.action || target.closest("[data-action]")?.dataset.action;
  if (!employeeId) {
    return;
  }

  if (action === "fire") {
    removeEmployee(employeeId);
    resultPanel.classList.add("hidden");
    renderAll();
    return;
  }
  selectEmployee(employeeId, action === "audit");
  const employee = getSelectedEmployee();
  setStatus(
    action === "audit"
      ? `状态：已锁定 ${employee.name}，下一步复制提示词去外部 AI 审问。`
      : `状态：正在巡视 ${employee.name} 的工位。`,
  );
  if (action === "audit") {
    openAuditModal(true);
  }
});

launchAuditBtn.addEventListener("click", () => {
  const employee = getSelectedEmployee();
  openAuditModal(true);
  setStatus(`状态：${employee.name} 的审问词已经就位，去问它刚刚到底做了什么。`);
});

recruitEmployeeBtn.addEventListener("click", () => {
  openRecruitModal(true);
  setStatus("状态：已打开招募窗口，复制提示词去外部 AI 招人。");
});

openSummaryBtn.addEventListener("click", () => {
  openSummaryModal();
  setStatus("状态：已打开工作总结窗口，可以生成今日日报。");
});

openConfigBtn.addEventListener("click", () => {
  openConfigModal();
  setStatus("状态：已打开 API 配置窗口，可以填写你自己的参数。");
});

closeAuditModalBtn.addEventListener("click", () => {
  closeModal(auditModalEl);
});

closeConfigModalBtn.addEventListener("click", () => {
  closeModal(configModalEl);
});

closeRecruitModalBtn.addEventListener("click", () => {
  closeModal(recruitModalEl);
});

closeSummaryModalBtn.addEventListener("click", () => {
  closeModal(summaryModalEl);
});

[auditModalEl, configModalEl, recruitModalEl, summaryModalEl].forEach((modalEl) => {
  modalEl.addEventListener("click", (event) => {
    if (event.target === modalEl) {
      closeModal(modalEl);
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }
  if (!auditModalEl.classList.contains("hidden")) {
    closeModal(auditModalEl);
    return;
  }
  if (!configModalEl.classList.contains("hidden")) {
    closeModal(configModalEl);
    return;
  }
  if (!recruitModalEl.classList.contains("hidden")) {
    closeModal(recruitModalEl);
    return;
  }
  if (!summaryModalEl.classList.contains("hidden")) {
    closeModal(summaryModalEl);
  }
});

modelProviderEl.addEventListener("change", () => {
  applyProviderPreset(modelProviderEl.value, true);
  setModelStatus(`已切换预设：${PROVIDER_PRESETS[modelProviderEl.value]?.label || "自定义"}`);
});

copyTemplateBtn.addEventListener("click", () => {
  const employee = getSelectedEmployee();
  copyText(promptPreviewEl.value, `状态：已复制 ${employee.name} 的审计提示词。`);
});

copyRecruitTemplateBtn.addEventListener("click", () => {
  copyText(recruitPromptPreviewEl.value, "状态：已复制招募提示词，去外部 AI 询问员工信息。");
});

fillExampleBtn.addEventListener("click", () => {
  inputEl.value = EXAMPLE_RECORD;
  setStatus("状态：已填充示例回复，可以直接测试收录台。");
});

fillRecruitExampleBtn.addEventListener("click", () => {
  recruitInputEl.value = EXAMPLE_RECRUIT_RECORD;
  setStatus("状态：已填充示例员工信息，可以直接保存新员工。");
});

clearBtn.addEventListener("click", () => {
  inputEl.value = "";
  setStatus("状态：收录台已清空，等待新的审问结果。");
});

clearRecruitBtn.addEventListener("click", () => {
  recruitInputEl.value = "";
  setStatus("状态：招募录入区已清空，等待新的员工资料。");
});

saveModelConfigBtn.addEventListener("click", () => {
  let config = getModelConfigFromInputs();
  const fixedBase = normalizeBigModelBaseUrl(config.baseUrl);
  if (fixedBase !== config.baseUrl.trim()) {
    modelBaseUrlEl.value = fixedBase;
    config = { ...config, baseUrl: fixedBase };
  }
  saveModelConfig(config);
  renderModelConfig();
  setStatus(
    config.apiKey && config.model && config.baseUrl
      ? "状态：模型配置已保存，后续会优先使用你的 API Key 生成审计结论。"
      : "状态：模型配置已保存，但当前仍是不完整配置。",
  );
});

testModelConfigBtn.addEventListener("click", async () => {
  const config = getModelConfigFromInputs();
  const fixedBase = normalizeBigModelBaseUrl(config.baseUrl);
  if (fixedBase !== config.baseUrl.trim()) {
    modelBaseUrlEl.value = fixedBase;
    config.baseUrl = fixedBase;
  }
  const originalText = testModelConfigBtn.textContent;
  testModelConfigBtn.disabled = true;
  testModelConfigBtn.textContent = "测试中...";
  setModelStatus("连接测试中...");
  setStatus("状态：正在测试模型连接。");

  try {
    const result = await testModelConnection(config);
    setModelStatus("连接成功", "ok");
    syncConfigStatusDot(config);
    setStatus(`状态：模型连接测试成功，返回：${result}`);
  } catch (error) {
    setModelStatus(error instanceof Error ? error.message : "连接失败", "error");
    const dot = document.querySelector("#config-status-dot");
    if (dot) {
      dot.classList.remove("ok");
      dot.classList.add("error");
    }
    setStatus("状态：模型连接测试失败，请检查 Base URL、Model 或 API Key。");
  } finally {
    testModelConfigBtn.disabled = false;
    testModelConfigBtn.textContent = originalText;
  }
});

saveRecruitBtn.addEventListener("click", () => {
  const raw = recruitInputEl.value.trim();
  if (!raw) {
    setStatus("状态：先把外部 AI 返回的员工信息贴回来，再保存员工。");
    return;
  }

  const payload = parseRecruitRecord(raw);
  const employee = createRecruitEmployee(payload);
  employees.unshift(employee);
  selectedEmployeeId = employee.id;
  recruitInputEl.value = "";
  closeModal(recruitModalEl);
  renderAll();
  setStatus(`状态：已招募 ${employee.name} 入职，并加入工作室看板。`);
});

generateSummaryBtn.addEventListener("click", async () => {
  const originalText = generateSummaryBtn.textContent;
  generateSummaryBtn.disabled = true;
  generateSummaryBtn.textContent = "生成中...";
  summaryOutputEl.value = "正在汇总全员工作内容，请稍候...";

  try {
    const summary = await generateDailySummaryWithModel();
    summaryOutputEl.value = summary || "模型返回为空，请稍后重试。";
  } catch (error) {
    summaryOutputEl.value = error instanceof Error ? error.message : "工作日报生成失败。";
  } finally {
    generateSummaryBtn.disabled = false;
    generateSummaryBtn.textContent = originalText;
  }
});

generateBtn.addEventListener("click", async () => {
  const raw = inputEl.value.trim();
  if (!raw) {
    setStatus("状态：先把外部 AI 的回复贴回来，再保存工位审计结果。");
    return;
  }

  const payload = parseRecord(raw, getSelectedEmployee());
  const employee = getSelectedEmployee();
  const costProfile = getCostProfile(extractNumericCost(payload.cost), payload);
  const originalButtonText = generateBtn.textContent;

  generateBtn.disabled = true;
  generateBtn.textContent = "保存中...";
  setStatus("状态：正在整理审计结果。");

  try {
    const modelReport = await generateAuditReportWithModel(payload, costProfile, employee);
    renderAuditResult(payload, modelReport || undefined);
    setStatus(modelReport
      ? `状态：已通过 ${loadModelConfig().model} 生成并保存审计结果。`
      : `状态：未配置模型，已使用本地规则保存 ${payload.employeeName} 的审计结果。`);
  } catch (error) {
    renderAuditResult(payload);
    setStatus(`状态：模型调用失败，已回退为本地审计结果。`);
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = originalButtonText;
  }
});

document.addEventListener("pointermove", onWhipPointerMove, { passive: true });
document.addEventListener(
  "keydown",
  (event) => {
    if (
      event.key === "Escape" &&
      whipModeEnabled &&
      badclaudeWhipReady &&
      typeof BadClaudeWhip !== "undefined" &&
      BadClaudeWhip.hasWhip()
    ) {
      BadClaudeWhip.startDrop();
    }
  },
  true,
);

if (typeof BadClaudeWhip !== "undefined" && badclaudeWhipCanvasEl) {
  BadClaudeWhip.init(badclaudeWhipCanvasEl, {});
  badclaudeWhipReady = true;
  document.body.classList.add("badclaude-whip-ready");
}

applyCharacterPresetsToEmployees();
renderAll();
probeLocalFxAssets();
setInterval(() => {
  renderOverview();
  renderStudio();
}, 60000);
