# dsh-multi-pane

把 DeepSeek Harness（DSH）Web 界面的主区域变成**多窗口工作台**：单窗口到 3×3 九窗口，行列各自可选 1–3。

每个格子绑定自己的会话——对话记录、输入框、附件、审批、停止都在格子里可用，多个会话可以同时运行，不用来回切页面。

![布局](docs/layouts.svg)

## 安装

```sh
# 直接从这个仓库装（纯 JS，无构建步骤，也不需要放行 pnpm 构建脚本）
dsh plugin --profile <profile> add github:void-universe/dsh-multi-pane

# 从本地目录
dsh plugin --profile <profile> add ./dsh-multi-pane

# 从打好的 tarball（在 Releases 页面下载）
dsh plugin --profile <profile> add ./dsh-multi-pane-1.0.7.tgz
```

装完刷新页面，左侧栏底部会出现 **多窗口** 入口。

## 使用

- 顶部工具栏用 **列**、**行** 两个选择器各自选 1–3，所以 1×1、2×1、2×2、3×3 及中间尺寸都能用，最多九个窗口。
- 每个格子顶部选择它要显示的会话；**新建会话** 会在当前会话所在的 Workspace 里新建一个空会话。
- 绿点表示该会话正在运行。
- 选中另一个格子在用的会话会自动交换，保证同一个会话不会同时被两个编辑器编辑。
- 点 **返回对话**，或在左侧栏点任意会话，就离开网格。
- 布局和每格的会话保存在浏览器本地（`localStorage`，键 `dsh.multi-pane.v1`）；缩小布局只是隐藏多余格子，不会关闭会话。

## 截图

![运行中的 3×3 网格](docs/screenshot-3x3-masked.png)

运行中的 3×3 网格：九个窗口，其中两个开着真实会话，其余等待选择会话。左侧栏、账户头像，以及 Workstream 那个会话的文字已打码。

## 实现方式

每个格子先用 `ctx.sessions.retain()` 持有自己的会话，再用框架的 `SessionProvider` 绑定，然后渲染共享的 `conversation.content` Component Factory 的 `embedded` 变体——和右侧栏"子代理会话"页签完全同一套机制。因此插件不需要宿主端代码：`index.js` 只有一个空的 `apply()`，界面全部在 `client.js` 里，作为浏览器模块通过 `dsh.client` 加载。

## 从插件市场安装（实验性）

仓库里同时发布了一份 format-1 插件索引，供 DSH 的实验性插件市场使用：

1. 在 **Plugins** 里启用随 DSH 附带的 experimental plugin market 组合；
2. 在 **Discover** 里添加索引地址：`https://void-universe.github.io/dsh-multi-pane/index.json`。

## 反馈

发布帖与讨论：[DSH Discussions #14702](https://github.com/deepseek-ai/deepseek-harness/discussions/14702)。

## 已知限制

- 网格替换主区域，不是与普通对话并排的分屏。
- 两栏时每格约半个主栏宽；3×3 时每格约三分之一宽和三分之一高，只有大窗口才舒服。
- 会话选择器列出已加载的会话目录，不按 Workspace / 归档分组。
- 布局是浏览器本地的，不同窗口/设备之间不同步。

## 开发

```sh
# 改完 client.js，重新安装一次让客户端 bundle 版本变化
dsh plugin --profile <profile> remove dsh-multi-pane
dsh plugin --profile <profile> add ./dsh-multi-pane
```

`client.js` 是手写的、用 `React.createElement` 的普通 JS，没有打包和 TypeScript 步骤。颜色全部走宿主的 `--dsw-*` 主题 token，文案通过 `ctx.locale` 注册（zh + en）。

## 许可证

MIT © 2026 Jiajun Xie
