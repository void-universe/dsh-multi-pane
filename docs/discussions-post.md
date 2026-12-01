# dsh-multi-pane — up to 3×3 live conversation panes

I built a small Web-UI bundle that turns the main column into a grid of conversation panes: 1 to 9 of them (columns 1–3 × rows 1–3).

**Why:** when a backtest runs in one session, a strategy edit sits in another, and docs lookups in a third, switching back and forth breaks the flow. The grid keeps them all visible at once.

![A 2×2 grid in the running app](https://raw.githubusercontent.com/void-universe/dsh-multi-pane/main/docs/screenshot-2x2.png)

*A 2×2 grid in the running app. Message text, session titles, and both side panels are covered with bars; the layout and composers stay visible. (The capture predates the column/row toolbar.)*

**What a pane does:** each pane binds its own Session — transcript, composer, attachments, approvals, and Stop all work in place — so several Sessions run side by side. The bar at the top of each pane picks that pane's Session from a themed menu, a green dot marks a running turn, and one Session never lands in two panes (picking it swaps the two panes instead of opening a second editor).

**How it works:** each pane retains its Session with `ctx.sessions.retain()`, binds it through the framework's `SessionProvider`, and renders the shared `conversation.content` Component Factory in its `embedded` variant — the same mechanism the right Sidebar uses for a subagent conversation tab. The bundle therefore has no Host code: `index.js` exports an empty `apply()` and the whole surface lives in `client.js`, loaded through `dsh.client`.

**Install:**

```
dsh plugin --profile <profile> add github:void-universe/dsh-multi-pane#v1.0.6
```

Plain JavaScript, so there is no build step and no pnpm build allowance. Reload the Web page afterwards; **Multi-window** appears at the bottom of the left sidebar.

**Also available from an index:** a format-1 plugin index for the experimental Discover tab lives at `https://void-universe.github.io/dsh-multi-pane/index.json`.

**Repo:** https://github.com/void-universe/dsh-multi-pane (tagged `dsh-plugin`)

**Known limits:** the grid replaces the main column rather than splitting beside the Conversation; a 3×3 grid gives each pane about a third of the width and height, which is only comfortable in a large window; the picker lists the loaded Session catalog without workspace or archive grouping.

---

### 中文说明

把主区域变成 1–3 列 × 1–3 行的会话网格（最多 3×3 九窗口），每个格子绑定自己的会话，对话、输入框、附件、审批、Stop 都能独立使用，多个会话可以同时运行。

实现上每格用 `SessionProvider` 绑定会话，再渲染共享的 `conversation.content` 的 `embedded` 变体——和右侧栏的子代理会话页签同一套机制，因此插件没有宿主端代码。

安装：`dsh plugin --profile <profile> add github:void-universe/dsh-multi-pane#v1.0.6`，刷新页面后左侧栏底部出现「多窗口」。
