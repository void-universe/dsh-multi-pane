# Multi-window workspace

The **Multi-window** entry at the bottom of the left Sidebar opens a grid of conversation panes in the main column.

![A 3×3 grid in the running app](screenshot-3x3-masked.png)

*A 3×3 grid in the running app: nine panes, two holding conversations. The left sidebar, avatar, and the Workstream conversation's text are masked.*

## Layouts

Two toolbar controls choose the number of **columns** and **rows**, each from 1 to 3, so every size from a single pane up to a 3×3 grid of nine is available:

| Columns × rows | Panes | Typical use |
|---|---|---|
| 1 × 1 | 1 | One Session, full column |
| 2 × 1 | 2 | Two Sessions side by side |
| 1 × 2 | 2 | Two Sessions stacked |
| 2 × 2 | 4 | Two or four Sessions at once |
| 3 × 3 | 9 | A wall of sessions in a large window |

The choice is stored in this browser (`localStorage`, key `dsh.multi-pane.v1`) together with the Session each pane was showing, so reopening the entry restores the same arrangement. Shrinking the grid hides the extra panes instead of closing them: going back to 3×3 brings the same Sessions, drafts, and scroll positions back.

## Using a pane

- The bar at the top of each pane picks that pane's Session from the loaded Session catalog. A Session that another pane already shows is swapped into this pane, so one Session is never edited in two panes at once.
- **New session** starts a blank Session in the Workspace of the Session this pane was showing, or of the Conversation that was on screen. If no Workspace is available, the toolbar reports it instead of opening a Session with no project.
- A green dot in a pane's bar means that Session's turn is running.
- **Back to conversation** (and picking any Session in the left Sidebar) leaves the grid and returns to the ordinary Conversation panel.

Each pane renders the same Conversation surface as an embedded occurrence in the right Sidebar: transcript, composer, attachments, approvals, and Stop all work in place, and prompts go to that pane's own Session — so several Sessions can run at the same time.

## Limitations

- The grid replaces the main column while it is open; it is not a split view beside the ordinary Conversation.
- Two panes get about half the column width each; a 3×3 grid gives each pane about a third of the width and a third of the height, which is only comfortable in a large window. Collapse the left Sidebar or widen the window for more room.
- Every visible pane keeps a live Conversation view, so nine panes means nine subscriptions and nine composers.
- The picker lists the loaded catalog as the Host lists it, without workspace or archive grouping.
- Pane layout is browser-local and not synchronized between windows or devices.
- This plugin sends no real orders and has nothing to do with trading; it only arranges browser panes.
