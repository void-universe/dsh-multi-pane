# 公告草稿 / Announcement draft（发到 DSH Discussions）

## 中文版

**标题**：多窗口工作台插件：主区域 1 / 2 / 2×2 网格，多个会话同时跑

**正文**：

在做量化研究时我经常需要同时盯好几个会话：一个在跑回测、一个在改策略、一个在查文档。DSH 目前一次只看一个会话，来回切换很打断节奏，所以写了一个插件 **dsh-multi-pane**：

- 左侧栏底部的 **多窗口** 入口，把主区域变成行列各 1–3 的网格（最多 3×3 九窗口）；
- 每个格子绑定自己的 Session，对话、输入框、附件、审批、Stop 都能用，多个会话可以同时运行；
- 每格顶部有会话选择器（自绘下拉，跟随主题），绿点表示该会话正在运行；
- 布局和每格会话存在浏览器本地，缩小布局只隐藏多余窗口，不关会话；
- 点 **返回对话** 或左侧栏任意会话即可离开。

实现上没有宿主端代码：每格用 `ctx.sessions.retain()` 持有会话，通过 `SessionProvider` 绑定，再渲染共享的 `conversation.content` factory 的 `embedded` 变体——和右侧栏的子代理会话页签是同一套机制（`index.js` 里只有一个空的 `apply()`）。

安装：

```
dsh plugin --profile <profile> add github:void-universe/dsh-multi-pane
```

装完刷新页面即可，纯 JS、不需要构建授权。

仓库：https://github.com/void-universe/dsh-multi-pane

已知限制：它替换主区域而不是与对话并排分屏；两栏/四窗口时每格约半个主栏宽，窗口很窄时会挤。欢迎在讨论里反馈问题或用例。

---

## English version

**Title**: Multi-pane workspace: 1 / 2 / 2×2 conversation grid in the main column

**Body**:

I often keep several Sessions going at once — a backtest running in one, a strategy edit in another, docs lookup in a third. DSH shows one Session at a time, and switching back and forth broke my flow, so I wrote a plugin: **dsh-multi-pane**.

- A **Multi-window** entry at the bottom of the left sidebar turns the main column into a grid of 1–3 columns by 1–3 rows (up to 3×3, nine panes).
- Each pane holds its own Session: transcript, composer, attachments, approvals, and Stop all work in place, and several Sessions run at the same time.
- Each pane's bar has a themed Session picker; a green dot marks a running turn.
- Layout and per-pane Sessions persist in browser storage; shrinking the layout hides panes instead of closing them.
- **Back to conversation** (or picking any Session in the sidebar) leaves the grid.

There is no Host code: each pane retains its Session with `ctx.sessions.retain()`, binds it through `SessionProvider`, and renders the shared `conversation.content` factory in its `embedded` variant — the same mechanism the right Sidebar uses for a subagent conversation tab. `index.js` contains only an empty `apply()`.

Install:

```
dsh plugin --profile <profile> add github:void-universe/dsh-multi-pane
```

Plain JavaScript: no build step and no pnpm build allowance needed. Reload the page afterwards.

Repository: https://github.com/void-universe/dsh-multi-pane

Known limits: the grid replaces the main column rather than splitting beside the Conversation, and two- or four-pane layouts leave each pane about half the column wide, which gets cramped in a narrow window. Feedback and use cases welcome in Discussions.
