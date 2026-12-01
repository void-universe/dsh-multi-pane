# dsh-multi-pane

English | [中文](README.zh.md)

A DeepSeek Harness (DSH) Web-UI bundle that turns the main column into a grid of live conversation panes: **1, 2 (side by side), 2 (stacked), or 2×2**.

Each pane holds its own Session — transcript, composer, attachments, approvals, and Stop all work in place — so several Sessions can run at the same time without switching pages.

![Layouts](docs/layouts.svg)

## Install

```sh
# from this git host (plain JavaScript, no build step, no pnpm build allowance needed)
dsh plugin --profile <profile> add github:void-universe/dsh-multi-pane

# from a local checkout
dsh plugin --profile <profile> add ./dsh-multi-pane

# from a packed tarball (attached to each release)
dsh plugin --profile <profile> add ./dsh-multi-pane-1.0.4.tgz

# from npm, once published
dsh plugin --profile <profile> add dsh-multi-pane
```

Then reload the Web page. The **Multi-window** entry appears at the bottom of the left sidebar.

The bundle declares no `dsh` peer dependency and activates only in the Web client, so it works with any profile that composes `@deepseek-ai/dsh-web-app`.

## Use

- Pick a layout in the toolbar: single, side by side, stacked, or 2×2.
- Each pane's bar picks that pane's Session; **New session** starts a blank Session in the Workspace of the Session the pane was showing.
- A green dot means that Session's turn is running.
- Choosing a Session another pane already shows swaps the two panes, so one Session never gets two editors.
- **Back to conversation**, or picking any Session in the left sidebar, leaves the grid.
- Layout and per-pane Sessions persist in this browser (`localStorage`, key `dsh.multi-pane.v1`). Shrinking the layout hides extra panes instead of closing them.

## How it works

Each pane retains its Session with `ctx.sessions.retain()`, binds it with the framework's `SessionProvider`, and renders the shared `conversation.content` Component Factory in its `embedded` variant — the same mechanism the right Sidebar uses for a subagent conversation tab. The panel therefore needs no Host code: `index.js` only exports an empty `apply()`, and the whole surface lives in `client.js`, loaded as a browser module through `dsh.client`.

## From the plugin market (experimental)

This repository also publishes a format-1 plugin index for DSH's experimental **Discover** tab:

1. Enable the shipped *experimental plugin market* bundle in **Plugins**.
2. In **Discover**, add the index URL `https://void-universe.github.io/dsh-multi-pane/index.json`.

The index pins the exact commit of each listed version, so an install from Discover is reproducible.

## Limits

- The grid replaces the main column; it is not a split view beside the ordinary Conversation.
- Two- and four-pane layouts give each pane roughly half the column width — usable but cramped below ~400px.
- The picker lists the loaded Session catalog as the Host lists it, without workspace or archive grouping.
- Pane layout is browser-local and not synced between windows or devices.
- No real trading orders are involved; the plugin only arranges browser panes.

## Develop

```sh
# edit client.js, then reinstall so the client bundle revision changes
dsh plugin --profile <profile> remove @local/dsh-multi-pane
dsh plugin --profile <profile> add ./dsh-multi-pane
```

`client.js` is hand-written ES5-era JavaScript using `React.createElement`; no bundler or TypeScript step is involved. Theme colours come from the host's `--dsw-*` tokens, and all UI copy is registered through `ctx.locale` (`zh` + `en`).

## 中文说明

把 DSH Web 界面的主区域变成多窗口网格：单窗口、左右两栏、上下两栏、2×2 四窗口。每个格子绑定自己的会话，对话、输入框、附件、审批、停止都能独立使用，多个会话可以同时运行。

安装：`dsh plugin --profile <profile> add ./dsh-multi-pane`（或 tarball / git / npm），刷新页面后左侧栏底部会出现 **多窗口** 入口。布局与每格的会话保存在浏览器本地；缩小布局只是隐藏多余窗口，不会关闭会话。

实现方式是每个格子用 `SessionProvider` 绑定各自的会话，再渲染共享的 `conversation.content`（`embedded` 变体）——与右侧栏"子代理会话"页签同一套机制，因此 plug-in 不需要宿主端代码。

## License

MIT © 2026 Jiajun Xie
