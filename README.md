# dsh-multi-pane

English | [中文](README.zh.md)

A DeepSeek Harness (DSH) Web-UI bundle that turns the main column into a grid of live conversation panes: **from a single pane up to a 3×3 grid of nine**.

Each pane holds its own Session — transcript, composer, attachments, approvals, and Stop all work in place — so several Sessions can run at the same time without switching pages.

![Layouts](docs/layouts.svg)

## Install

```sh
# from this git host (plain JavaScript, no build step, no pnpm build allowance needed)
dsh plugin --profile <profile> add github:void-universe/dsh-multi-pane

# from a local checkout
dsh plugin --profile <profile> add ./dsh-multi-pane

# from a packed tarball (attached to each release)
dsh plugin --profile <profile> add ./dsh-multi-pane-1.0.7.tgz

# from npm, once published
dsh plugin --profile <profile> add dsh-multi-pane
```

Then reload the Web page. The **Multi-window** entry appears at the bottom of the left sidebar.

The bundle declares no `dsh` peer dependency and activates only in the Web client, so it works with any profile that composes `@deepseek-ai/dsh-web-app`.

## Use

- Two axis controls in the toolbar pick **columns** and **rows** from 1 to 3 each, so 1×1, 2×1, 2×2, 3×3 and every size in between; the pane budget is nine.
- Each pane's bar picks that pane's Session; **New session** starts a blank Session in the Workspace of the Session the pane was showing.
- A green dot means that Session's turn is running.
- Choosing a Session another pane already shows swaps the two panes, so one Session never gets two editors.
- **Back to conversation**, or picking any Session in the left sidebar, leaves the grid.
- Layout and per-pane Sessions persist in this browser (`localStorage`, key `dsh.multi-pane.v1`). Shrinking the layout hides extra panes instead of closing them.

Panes are cheap but not free: each visible pane keeps a live Conversation view, so a 3×3 grid is nine subscriptions and nine composers. Use the sizes you need.

## Screenshot

![A 2×2 grid in the running app](docs/screenshot-2x2.png)

A 2×2 grid in the running app. Message text, session titles, and both side panels are covered with bars, while the pane layout and the composers stay visible. (The capture predates the column/row toolbar, so it still shows the old preset buttons.)

## How it works

Each pane retains its Session with `ctx.sessions.retain()`, binds it with the framework's `SessionProvider`, and renders the shared `conversation.content` Component Factory in its `embedded` variant — the same mechanism the right Sidebar uses for a subagent conversation tab. The panel therefore needs no Host code: `index.js` only exports an empty `apply()`, and the whole surface lives in `client.js`, loaded as a browser module through `dsh.client`.

## From the plugin market (experimental)

This repository also publishes a format-1 plugin index for DSH's experimental **Discover** tab:

1. Enable the shipped *experimental plugin market* bundle in **Plugins**.
2. In **Discover**, add the index URL `https://void-universe.github.io/dsh-multi-pane/index.json`.

The index pins the exact commit of each listed version, so an install from Discover is reproducible.

## Feedback

Announcement and questions: [DeepSeek Harness Discussions #14702](https://github.com/deepseek-ai/deepseek-harness/discussions/14702).

## Limits

- The grid replaces the main column; it is not a split view beside the ordinary Conversation.
- Two-pane layouts give each pane roughly half the column width; a 3×3 grid gives each about a third of the width and height, which is only comfortable in a large window.
- The picker lists the loaded Session catalog as the Host lists it, without workspace or archive grouping.
- Pane layout is browser-local and not synced between windows or devices.
- No real trading orders are involved; the plugin only arranges browser panes.

## Develop

```sh
# edit client.js, then reinstall so the client bundle revision changes
dsh plugin --profile <profile> remove dsh-multi-pane
dsh plugin --profile <profile> add ./dsh-multi-pane
```

`client.js` is hand-written JavaScript using `React.createElement`; no bundler or TypeScript step is involved. Theme colours come from the host's `--dsw-*` tokens, and all UI copy is registered through `ctx.locale` (`zh` + `en`).

## 中文说明

中文文档见 [README.zh.md](README.zh.md)。

## License

MIT © 2026 Jiajun Xie
