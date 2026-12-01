# Multi-window workspace

The **Multi-window** entry at the bottom of the left Sidebar opens a grid of conversation panes in the main column.

## Layouts

| Control | Panes |
|---|---|
| Single | 1 |
| Side by side | 2, left and right |
| Stacked | 2, top and bottom |
| 2×2 | 4 |

The choice is stored in this browser (`localStorage`, key `dsh.multi-pane.v1`) together with the Session each pane was showing, so reopening the entry restores the same arrangement. Shrinking the layout hides the extra panes instead of closing them: switching back to 2×2 brings the same Sessions, drafts, and scroll positions back.

## Using a pane

- The bar at the top of each pane picks that pane's Session from the loaded Session catalog. A Session that another pane already shows is swapped into this pane, so one Session is never edited in two panes at once.
- **New session** starts a blank Session in the Workspace of the Session this pane was showing, or of the Conversation that was on screen. If no Workspace is available, the toolbar reports it instead of opening a Session with no project.
- A green dot in a pane's bar means that Session's turn is running.
- **Back to conversation** (and picking any Session in the left Sidebar) leaves the grid and returns to the ordinary Conversation panel.

Each pane renders the same Conversation surface as an embedded occurrence in the right Sidebar: transcript, composer, attachments, approvals, and Stop all work in place, and prompts go to that pane's own Session — so several Sessions can run at the same time.

## Limitations

- The grid replaces the main column while it is open; it is not a split view beside the ordinary Conversation.
- Panes are about half the column wide in the two- and four-pane layouts; they are usable but cramped below roughly 400px each. Widen the window or collapse the left Sidebar for more room.
- The picker lists the loaded catalog as the Host lists it, without workspace or archive grouping.
- Pane layout is browser-local and not synchronized between windows or devices.
- This plugin sends no real orders and has nothing to do with trading; it only arranges browser panes.
