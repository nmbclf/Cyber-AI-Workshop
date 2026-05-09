# 赛博工作室 — 项目交接说明

本文档供将项目迁移到另一台电脑或交给其他同事时快速上手。与 `README.md`、`docs/PRD.md` 互补：README 偏使用步骤，PRD 偏产品草案，本文偏**工程与数据**。

---

## 一、项目是什么

轻量前端单页：**「AI 员工工位看板 + 外部大模型协作」**。用户在页面上巡视像素工位、招募/审问虚拟员工、把外部 AI 按模板返回的文本贴回应用，解析后回写到工位；可选配置 OpenAI 兼容接口，用于**生成审计结论**和**生成工作总结日报**。

世界观：`token` 视为员工成本，带一点黑色幽默的「资本家述职」氛围。

---

## 二、技术栈与运行方式

| 项 | 说明 |
|----|------|
| 形态 | **纯静态**：`index.html` + `styles.css` + `script.js`，无构建步骤、无 npm 依赖（页面本身）。 |
| 运行 | 用浏览器**直接打开** `index.html`，或通过任意静态服务器（如 `npx serve`）打开同一目录。 |
| 脚本语言 | 浏览器端 ES 模块未使用；逻辑集中在 `script.js`。 |
| 可选工具链 | `tools/generate-whip-pixels.mjs`：Node 脚本，用于生成鞭子像素资源（一般交接**不必**重跑，除非改鞭子美术）。 |

**换电脑时注意**：整目录拷贝须包含 `index.html`、`script.js`、`styles.css`、`badclaude-whip.js`、`assets/`（含角色 PNG、特效 SVG 等子路径——代码里引用了多帧角色图，请保持仓库/拷贝完整）。

---

## 三、目录结构（核心文件）

```
2604AI编程摸鱼工具/
├── index.html              # 入口：布局、模态框（审问/API/招募/总结）
├── script.js               # 几乎全部业务逻辑与 DOM 事件
├── styles.css              # 样式
├── badclaude-whip.js       # 鞭子交互（画布等），由 index 先于 script 引入
├── assets/                 # 像素角色帧图、鞭子 SVG 等静态资源
├── tools/
│   └── generate-whip-pixels.mjs   # 可选：生成鞭子相关 PNG
└── docs/
    ├── PRD.md              # 产品草案（线框与 MVP 与正文略有年代差，以实际页面为准）
    └── HANDOVER.md         # 本交接文档
```

---

## 四、功能模块速查（对应代码）

| 功能 | 说明 | 代码入口（均在 `script.js`） |
|------|------|------------------------------|
| 工位渲染 | 员工卡片、像素人、任务/等待/成本/最近交付 | `renderStudio`、`renderOverview` |
| 招募 | 复制招募提示词 → 外部 AI → 粘贴结构化录入 → 保存员工 | `createRecruitPrompt`、`parseRecruitRecord`、`RECRUIT_FIELD_MAP`、`saveRecruitBtn` |
| 审问 / 审计 | 复制审计提示词 → 粘贴工作记录 → 保存（可调用已配置模型生成结论） | `createPrompt`、`parseRecord`、`FIELD_MAP`、`generateBtn` 相关流程 |
| API 配置 | Base URL、Model、API Key、Temperature、供应商预设 | `MODEL_CONFIG_KEY`、`loadModelConfig`、`saveModelConfig`、智谱等 `PROVIDER_PRESETS` |
| 工作总结日报 | 汇总在职员工，调用聊天接口生成纯文本短日报 | `generateDailySummaryWithModel` |
| 文本清洗 | 工位展示去 Markdown、HTML 转义；招募/审计解析时 strip | `stripLightMarkdownToPlainText`、`formatDeskCardHtml` |
| 入职代号 | 独立字段 + 从「员工名称」括号里解析；标题展示与长度截断 | `onboardAlias`、`splitRecruitedDisplayName`、`formatEmployeeDeskTitle` |
| 鞭子动效 | BadClaude 或 SVG 光标跟随 | `badclaude-whip.js`、脚本内 whip 相关变量与监听 |

---

## 五、本地持久化（localStorage）

员工列表**默认写在 `script.js` 内存数组里**，刷新页面会恢复为内置种子数据（除非你们已改为从 localStorage 读——当前仓库逻辑以代码为准）。

会写入 **localStorage** 的只有：

| Key | 用途 |
|-----|------|
| `cyber-workshop-model-config` | 模型供应商、Base URL、Model、API Key、Temperature 等 |
| `cyber-workshop-character-assignments` | 员工 ID → 像素角色预设 ID 的映射 |

**交接提示**：换机器后需重新在「API 设置」里填 Key；角色映射会随域名/端口变化独立存储。

---

## 六、外部 API 约定

- 使用 **OpenAI 兼容** 的 Chat Completions（`/chat/completions` 路径由 `getChatCompletionsEndpoint` 等与 Base URL 拼接）。
- **智谱**：文档与界面强调 Base URL 需以 **`/v4`** 结尾，否则易 404。
- 审问生成结论、测试连接、日报生成均走同一套配置；失败时审计有**本地回退**文案逻辑（见保存审计相关分支）。

---

## 七、结构化录入格式

- **审计（FIELD_MAP）**：字段标签含「员工名称」「任务名称」「本轮做了什么」「当前进度」等，解析器按行首 `标签：内容` 识别，多行会归并到上一字段。
- **招募（RECRUIT_FIELD_MAP）**：含「员工名称」「入职代号」「使用模型/工具」「岗位定位」「当前任务」「最近产出」等。

修改模板时务必同时改：**提示词函数**（`createPrompt` / `createRecruitPrompt`）、**字段映射数组**、以及 **`EXAMPLE_RECORD` / `EXAMPLE_RECRUIT_RECORD`** 示例，避免用户粘贴格式与解析器不一致。

---

## 八、已知与 PRD 的差异

- PRD 里「页面 1/2/3/4」线框：当前实现为**单页 + 多个模态框**（审问、配置、招募、工作总结），交互等价但布局描述以实际 `index.html` 为准。
- 产品能力在迭代中增加了：**招募员工**、**工作总结日报**、**文本去 Markdown**、**入职代号**等，PRD 未全部覆盖，以代码与 README 为准。

---

## 九、建议的交接检查清单

1. 整文件夹复制到新电脑，路径尽量**无异常字符**（避免极少数浏览器对 `file://` 的限制；若异常，用本地 HTTP 服务打开）。
2. 浏览器打开 `index.html`，确认 `assets` 下角色图加载正常、无控制台 404。
3. 打开「API 设置」，用「测试连接」验证网络与 Key。
4. 走一遍：**招募 → 保存员工 → 选中工位 → 发起审问 → 粘贴示例记录 → 保存审计结果**。
5. 打开「工作总结」→「生成日报」确认模型调用与纯文本输出符合预期。

---

## 十、后续可改方向（非必须）

- 将 `employees` 持久化到 `localStorage` 或 JSON 文件，避免刷新丢失自定义员工。
- PRD 与 README 合并更新一版，与当前模态结构对齐。
- 若需部署到公网，注意 **API Key 仅放前端有泄露风险**，可改为自有后端代理。

---

**文档版本**：与仓库当前功能同步撰写；若代码有变，请同步更新本节与「功能模块速查」表。
