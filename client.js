window.__ModuleLoader__.load({
  id: 'dsh-multi-pane',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const useEffect = React.useEffect;
    const useMemo = React.useMemo;
    const useRef = React.useRef;
    const useState = React.useState;

    /** Locale namespace owned by this plugin. */
    const NS = 'multiPane';
    /** The id shared by the sidebar entry and the main panel it opens. */
    const PANEL_ID = 'multiPane';
    /** Reference-source key used for every Session this panel keeps alive. */
    const SOURCE = 'multiPane';
    const STORAGE_KEY = 'dsh.multi-pane.v1';
    /** The grid tops out at 3 columns × 3 rows, so nine panes. */
    const MAX_COLS = 3;
    const MAX_ROWS = 3;
    const MAX_CELLS = MAX_COLS * MAX_ROWS;
    const DEFAULT_COLS = 2;
    const DEFAULT_ROWS = 1;

    const DICT = {
      zh: {
        'panel.label': '多窗口',
        'page.title': '多窗口工作台',
        'page.return': '返回对话',
        'page.clear': '清空窗口',
        'axis.columns': '列',
        'axis.rows': '行',
        'cell.pick': '选择会话',
        'cell.new': '新建会话',
        'cell.loading': '正在打开会话…',
        'cell.failed': '这个会话没能打开，换一个试试。',
        'cell.retry': '重试',
        'cell.empty.title': '空窗口',
        'cell.empty.hint': '选一个会话，或新建一个，在这里同时运行。',
        'cell.running': '正在运行',
        'create.failed': '新建会话失败，稍后再试。',
        'page.hint': '每个窗口可以跑不同的会话，最多 3×3。',
      },
      en: {
        'panel.label': 'Multi-window',
        'page.title': 'Multi-window',
        'page.return': 'Back to conversation',
        'page.clear': 'Clear panes',
        'axis.columns': 'Columns',
        'axis.rows': 'Rows',
        'cell.pick': 'Pick a session',
        'cell.new': 'New session',
        'cell.loading': 'Opening session…',
        'cell.failed': 'This session could not be opened. Pick another one.',
        'cell.retry': 'Retry',
        'cell.empty.title': 'Empty pane',
        'cell.empty.hint': 'Pick a session, or start a new one, to run it here.',
        'cell.running': 'Running',
        'create.failed': 'Could not create a session. Try again.',
        'page.hint': 'Each pane can run a different session, up to 3×3.',
      },
    };

    function cn(name) {
      return 'dsmp-' + name;
    }

    /** Clamp one grid axis into 1..3; anything else falls back to its default. */
    function axis(value, fallback) {
      return Number.isInteger(value) && value >= 1 && value <= MAX_COLS ? value : fallback;
    }

    function emptyCells() {
      return new Array(MAX_CELLS).fill(null);
    }

    function normalizeCells(value) {
      const cells = emptyCells();
      if (!Array.isArray(value)) return cells;
      const seen = new Set();
      for (let index = 0; index < MAX_CELLS; index++) {
        const candidate = value[index];
        if (typeof candidate !== 'string' || candidate === '') continue;
        // One Session per pane: older or hand-edited storage must not give two
        // panes the same Session and two editors on one draft.
        if (seen.has(candidate)) continue;
        seen.add(candidate);
        cells[index] = candidate;
      }
      return cells;
    }

    /** Legacy `{ layout: '2x1' }` storage becomes explicit column and row counts. */
    function legacyAxes(layout) {
      if (typeof layout !== 'string') return undefined;
      const match = /^([1-9])x([1-9])$/.exec(layout);
      if (match === null) return undefined;
      return { cols: axis(Number(match[1]), DEFAULT_COLS), rows: axis(Number(match[2]), DEFAULT_ROWS) };
    }

    function loadState() {
      const fallback = { cols: DEFAULT_COLS, rows: DEFAULT_ROWS, cells: emptyCells() };
      let raw;
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch (_unreadable) {
        return fallback;
      }
      if (raw === null || raw === undefined) return fallback;
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (_malformed) {
        return fallback;
      }
      if (parsed === null || typeof parsed !== 'object') return fallback;
      const legacy = legacyAxes(parsed.layout);
      return {
        cols: axis(parsed.cols ?? legacy?.cols, DEFAULT_COLS),
        rows: axis(parsed.rows ?? legacy?.rows, DEFAULT_ROWS),
        cells: normalizeCells(parsed.cells),
      };
    }

    function saveState(state) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_unwritable) {
        // A full or disabled store only costs reload persistence; the panel stays usable.
      }
    }

    const STYLE_TEXT = [
      '.dsmp-root { display: flex; flex-direction: column; flex: 1 1 auto; height: 100%; min-height: 0;',
      '  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: inherit; }',
      '.dsmp-toolbar { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px;',
      '  padding: 10px 12px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }',
      "html[data-platform='darwin'] .dsmp-toolbar {",
      '  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));',
      '  padding-left: calc(var(--dsh-frame-leading-clearance, 0px) + 12px); }',
      '.dsmp-heading { display: flex; flex-direction: column; gap: 1px; min-width: 0; margin-right: 6px; }',
      '.dsmp-title { margin: 0; font-size: 13px; font-weight: 500; line-height: 18px; }',
      '.dsmp-hint { margin: 0; font-size: 11px; line-height: 15px; color: var(--dsw-alias-label-tertiary); }',
      '.dsmp-axis { display: inline-flex; align-items: center; gap: 2px; padding: 2px 6px;',
      '  border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); }',
      '.dsmp-axis-label { margin-right: 2px; font-size: 11px; line-height: 16px;',
      '  color: var(--dsw-alias-label-tertiary); }',
      '.dsmp-seg-btn { appearance: none; border: 0; background: transparent; color: var(--dsw-alias-label-secondary);',
      '  font: inherit; font-size: 12px; line-height: 20px; height: 24px; min-width: 24px; padding: 0 8px;',
      '  border-radius: var(--dsw-radius-sm); cursor: pointer; }',
      '.dsmp-seg-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }',
      ".dsmp-seg-btn[aria-pressed='true'] { background: var(--dsw-alias-bg-module-platform);",
      '  color: var(--dsw-alias-label-primary); box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-selected); }',
      '.dsmp-spacer { flex: 1 1 auto; }',
      '.dsmp-notice { font-size: 12px; color: var(--dsw-alias-state-error-primary); }',
      '.dsmp-action { appearance: none; height: 26px; padding: 0 10px; font: inherit; font-size: 12px;',
      '  border-radius: var(--dsw-radius-sm); border: 0.5px solid var(--dsw-alias-border-l3);',
      '  background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }',
      '.dsmp-action:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }',
      '.dsmp-grid { flex: 1 1 auto; min-height: 0; display: grid; gap: 1px;',
      '  background: var(--dsw-alias-border-l3); }',
      '.dsmp-cell { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0;',
      '  overflow: hidden; background: var(--dsw-alias-bg-base); }',
      '.dsmp-cellbar { flex: none; display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 8px;',
      '  border-bottom: 0.5px solid var(--dsw-alias-border-l3); }',
      '.dsmp-picker { display: flex; flex: 1 1 auto; min-width: 0; }',
      '.dsmp-picker-btn { display: flex; align-items: center; gap: 6px; flex: 1 1 auto; min-width: 0;',
      '  appearance: none; border: 0; border-radius: var(--dsw-radius-sm); background: transparent;',
      '  color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 18px;',
      '  padding: 2px 4px; cursor: pointer; text-align: left; }',
      '.dsmp-picker-btn:hover, .dsmp-picker-btn[aria-expanded="true"] {',
      '  background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }',
      '.dsmp-picker-btn:focus-visible {',
      '  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));',
      '  outline-offset: 1px; }',
      '.dsmp-picker-title { flex: 1 1 auto; min-width: 0; overflow: hidden;',
      '  text-overflow: ellipsis; white-space: nowrap; }',
      '.dsmp-caret { flex: none; color: var(--dsw-alias-label-caption); }',
      '.dsmp-menu { position: absolute; z-index: 30; top: 31px; left: 6px;',
      '  width: min(340px, calc(100% - 12px)); max-height: calc(100% - 40px);',
      '  box-sizing: border-box; display: flex; flex-direction: column; padding: 4px;',
      '  border-radius: var(--dsw-radius-lg);',
      '  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-2));',
      '  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);',
      '  box-shadow: var(--dsw-elevation-prominent); color: var(--dsw-alias-label-primary); }',
      '.dsmp-menu-list { min-height: 0; overflow-x: hidden; overflow-y: auto;',
      '  display: flex; flex-direction: column; }',
      '.dsmp-menu-row { box-sizing: border-box; display: flex; align-items: center; gap: 8px;',
      '  width: 100%; min-height: 32px; padding: 5px 7px; border: 0;',
      '  border-radius: var(--dsw-radius-md); background: transparent; color: inherit;',
      '  font: inherit; font-size: 12px; line-height: 18px; text-align: left; cursor: pointer; }',
      '.dsmp-menu-row:hover, .dsmp-menu-row:focus-visible {',
      '  background: var(--dsw-alias-interactive-bg-hover); outline: none; }',
      '.dsmp-row-title { flex: 1 1 auto; min-width: 0; overflow: hidden;',
      '  text-overflow: ellipsis; white-space: nowrap; }',
      '.dsmp-row-check { flex: none; width: 12px; color: var(--dsw-alias-state-business-primary); }',
      '.dsmp-menu-sep { flex: none; height: 0.5px; margin: 6px 4px;',
      '  background: var(--dsw-alias-border-l3); }',
      '.dsmp-menu-new { color: var(--dsw-alias-label-secondary); }',
      '.dsmp-dot { flex: none; width: 6px; height: 6px; border-radius: 50%;',
      '  background: var(--dsw-alias-border-l4); }',
      ".dsmp-dot[data-running='true'] { background: var(--dsw-alias-state-success-primary); }",
      '.dsmp-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }',
      '.dsmp-body > * { flex: 1 1 auto; min-height: 0; }',
      '.dsmp-conversation { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }',
      '.dsmp-conversation > * { flex: 1 1 auto; min-height: 0; }',
      '.dsmp-placeholder { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center;',
      '  justify-content: center; gap: 4px; padding: 16px; text-align: center;',
      '  color: var(--dsw-alias-label-tertiary); }',
      '.dsmp-placeholder p { margin: 0; font-size: 13px; line-height: 20px; }',
      '.dsmp-placeholder .dsmp-emptyhint { font-size: 12px; line-height: 18px; }',
      '.dsmp-placeholder .dsmp-action { margin-top: 8px; }',
    ].join('\n');

    /**
     * Session-scoped body of one pane: the same Conversation content an embedded
     * occurrence renders in the right Sidebar, chosen for this cell's Session.
     */
    function CellConversation(props) {
      const { sessionId, useSession, useConversation, useSessions, renderFactorySlot } = props;
      const session = useSession(value => value);
      const conversation = useConversation(value => value);
      const shellPhase = conversation.activeTargets.size > 0
        || (!session.blank && !session.awaitingFirstTurn)
        || session.running
        ? 'active'
        : session.promptAttempted ? 'engaging' : 'blank';
      const summaryBlank = useSessions(state => sessionId === undefined ? undefined : state.byId[sessionId]?.blank);
      const settling = shellPhase === 'blank' && session.openState === 'loading' && summaryBlank !== true;
      const hero = shellPhase === 'blank' && (session.openState === 'open' || summaryBlank === true);
      const phase = settling ? 'settling' : hero ? 'hero' : 'active';
      return h('div', { className: cn('conversation') },
        renderFactorySlot('conversation.content', { variant: 'embedded', phase, hero }, {
          slots: { views: FixedChatViews },
        }),
      );
    }

    /** Local View selection for an embedded occurrence: always Chat. */
    function FixedChatViews(props) {
      return props.renderSlot('conversation.session', { view: 'chat' });
    }

    /**
     * Contain one pane's failure so the other panes and the frame keep
     * rendering. The slot boundaries above this one deliberately rethrow, so a
     * broken binding inside a pane would otherwise blank the whole panel; here
     * it costs one retryable pane and a console error.
     */
    class CellBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { failed: false };
      }

      static getDerivedStateFromError() {
        return { failed: true };
      }

      componentDidCatch(error) {
        console.error('multi-pane: pane failed:', error);
      }

      render() {
        return this.state.failed ? this.props.fallback : this.props.children;
      }
    }

    /** One grid cell: session picker bar plus the bound Conversation occurrence. */
    function PaneCell(props) {
      const {
        index, sessionId, hidden, rows, ids, t, face, renderSlot, SessionProvider, onPick, onCreate,
      } = props;
      // The retained reference is stored together with the Session it belongs
      // to: a stale pair is never rendered, so a released reference can never
      // reach the Session provider during a switch.
      const [bound, setBound] = useState({ sessionId: null, reference: null });
      const [failed, setFailed] = useState(false);
      const [reload, setReload] = useState(0);
      const [menuOpen, setMenuOpen] = useState(false);
      const pickerRef = useRef(null);
      const menuRef = useRef(null);

      useEffect(() => {
        if (!menuOpen) return undefined;
        const onPointerDown = (event) => {
          const target = event.target;
          if (menuRef.current?.contains(target)) return;
          if (pickerRef.current?.contains(target)) return;
          setMenuOpen(false);
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          setMenuOpen(false);
          pickerRef.current?.focus();
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown);
        };
      }, [menuOpen]);

      useEffect(() => {
        if (!menuOpen) return;
        const selected = menuRef.current?.querySelector("[data-selected='true']");
        const first = menuRef.current?.querySelector('button');
        (selected ?? first)?.focus();
      }, [menuOpen]);

      // A pane whose Session disappears from the picker keeps a stale menu open.
      useEffect(() => { setMenuOpen(false); }, [sessionId]);
      useEffect(() => { if (hidden) setMenuOpen(false); }, [hidden]);

      useEffect(() => {
        setFailed(false);
        if (sessionId === null || sessionId === undefined) {
          setBound({ sessionId: null, reference: null });
          return undefined;
        }
        let owned;
        try {
          owned = face.retain(sessionId);
        } catch (_retainFailed) {
          setBound({ sessionId: null, reference: null });
          setFailed(true);
          return undefined;
        }
        setBound({ sessionId, reference: owned });
        return () => { owned.release(); };
      }, [sessionId, face, reload]);

      const reference = bound.sessionId === sessionId ? bound.reference : null;

      const options = useMemo(() => {
        const seen = new Set();
        const list = [];
        for (const id of ids) {
          if (seen.has(id)) continue;
          seen.add(id);
          const row = rows[id];
          if (row === undefined || row.origin === 'subagent') continue;
          list.push({ id, title: row.displayTitle ?? id });
        }
        // A seeded or restored Session outside this catalog (a subagent chat,
        // an archived row) must still be representable by the picker.
        if (sessionId !== null && sessionId !== undefined && !seen.has(sessionId)) {
          list.unshift({ id: sessionId, title: rows[sessionId]?.displayTitle ?? sessionId });
        }
        return list;
      }, [ids, rows, sessionId]);

      const running = sessionId !== null && sessionId !== undefined && rows[sessionId]?.running === true;

      const current = options.find(entry => entry.id === sessionId);

      const picker = h('div', { className: cn('picker') },
        h('button', {
          ref: pickerRef,
          type: 'button',
          className: cn('picker-btn'),
          'aria-haspopup': 'listbox',
          'aria-expanded': menuOpen ? 'true' : 'false',
          'aria-label': t('cell.pick'),
          title: current === undefined ? t('cell.pick') : current.title,
          onClick: () => setMenuOpen(open => !open),
        },
          h('span', { className: cn('picker-title') }, current === undefined ? t('cell.pick') : current.title),
          h('svg', {
            className: cn('caret'),
            width: 8,
            height: 8,
            viewBox: '0 0 8 8',
            'aria-hidden': true,
            focusable: false,
          }, h('path', { d: 'M1 2.6 4 5.6 7 2.6', fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 })),
        ),
      );

      // The themed menu replaces a native select, whose popup surface ignores
      // the host palette (white list on a light label colour in the dark theme).
      const menu = menuOpen ? h('div', {
        ref: menuRef,
        className: cn('menu'),
        role: 'listbox',
        'aria-label': t('cell.pick'),
      },
        h('div', { className: cn('menu-list') },
          options.map(entry => h('button', {
            key: entry.id,
            type: 'button',
            role: 'option',
            className: cn('menu-row'),
            'aria-selected': entry.id === sessionId ? 'true' : 'false',
            'data-selected': entry.id === sessionId ? 'true' : undefined,
            onClick: () => {
              setMenuOpen(false);
              if (entry.id !== sessionId) onPick(index, entry.id);
            },
          },
            h('span', { className: cn('row-title') }, entry.title),
            entry.id === sessionId ? h('span', { className: cn('row-check'), 'aria-hidden': true }, '✓') : null,
          )),
        ),
        h('div', { className: cn('menu-sep') }),
        h('button', {
          type: 'button',
          role: 'option',
          className: cn('menu-row') + ' ' + cn('menu-new'),
          onClick: () => {
            setMenuOpen(false);
            onCreate(index);
          },
        }, '＋ ' + t('cell.new')),
      ) : null;

      let body;
      if (sessionId === null || sessionId === undefined) {
        body = h('div', { className: cn('placeholder') },
          h('p', null, t('cell.empty.title')),
          h('p', { className: cn('emptyhint') }, t('cell.empty.hint')),
          h('button', { className: cn('action'), type: 'button', onClick: () => onCreate(index) }, t('cell.new')),
        );
      } else if (failed) {
        body = h('div', { className: cn('placeholder') }, h('p', null, t('cell.failed')));
      } else if (reference === null) {
        body = h('div', { className: cn('placeholder') }, h('p', null, t('cell.loading')));
      } else {
        body = h(SessionProvider, { session: reference }, renderSlot('multiPane.cell', {}));
      }

      return h('section', {
        className: cn('cell'),
        'data-cell': index,
        style: hidden ? { display: 'none' } : undefined,
      },
        h('div', { className: cn('cellbar') },
          h('span', {
            className: cn('dot'),
            'data-running': running ? 'true' : undefined,
            title: running ? t('cell.running') : undefined,
            'aria-hidden': true,
          }),
          picker,
        ),
        h('div', { className: cn('body') },
          h(CellBoundary, {
            key: (sessionId ?? 'empty') + ':' + reload,
            fallback: h('div', { className: cn('placeholder') },
              h('p', null, t('cell.failed')),
              h('button', {
                className: cn('action'),
                type: 'button',
                onClick: () => setReload(value => value + 1),
              }, t('cell.retry')),
            ),
          }, body),
        ),
        menu,
      );
    }

    /** The multi-window main panel. */
    function MultiPanePage(props) {
      const { useSessions, renderSlot, SessionProvider, t, face } = props;
      const [state, setState] = useState(loadState);
      const [notice, setNotice] = useState('');
      const ids = useSessions(snapshot => snapshot.ids);
      const rows = useSessions(snapshot => snapshot.byId);
      const seeded = useRef(false);
      const creating = useRef(false);

      useEffect(() => { saveState(state); }, [state]);

      // Seed the first pane with the conversation the user was already reading.
      useEffect(() => {
        if (seeded.current) return;
        if (state.cells.some(entry => entry !== null)) { seeded.current = true; return; }
        const current = face.currentSessionId();
        if (current === undefined) return;
        seeded.current = true;
        setState(prev => ({ ...prev, cells: [current, ...prev.cells.slice(1)] }));
      }, [ids, state.cells, face]);

      const geometry = { cols: state.cols, rows: state.rows };
      const visibleCount = geometry.cols * geometry.rows;

      const assign = (index, value, expected) => {
        setNotice('');
        setState(prev => {
          if (expected !== undefined && prev.cells[index] !== expected) return prev;
          const cells = prev.cells.slice();
          if (value !== null && value !== undefined) {
            const duplicate = cells.indexOf(value);
            if (duplicate !== -1 && duplicate !== index) cells[duplicate] = cells[index];
          }
          cells[index] = value;
          return { ...prev, cells };
        });
      };

      const create = (index) => {
        setNotice('');
        if (creating.current) return;
        creating.current = true;
        const expected = state.cells[index];
        let pending;
        try {
          pending = face.create(expected);
        } catch (_createFailed) {
          creating.current = false;
          setNotice(t('create.failed'));
          return;
        }
        Promise.resolve(pending).then((id) => {
          creating.current = false;
          if (id === undefined) {
            setNotice(t('create.failed'));
            return;
          }
          assign(index, id, expected);
        }, () => {
          creating.current = false;
          setNotice(t('create.failed'));
        });
      };

      return h('div', { className: cn('root'), 'data-multi-pane': '' },
        h('style', null, STYLE_TEXT),
        h('header', { className: cn('toolbar') },
          h('div', { className: cn('heading') },
            h('h1', { className: cn('title') }, t('page.title')),
            h('p', { className: cn('hint') }, t('page.hint')),
          ),
          h('div', { className: cn('axis'), role: 'group', 'aria-label': t('axis.columns') },
            h('span', { className: cn('axis-label') }, t('axis.columns')),
            [1, 2, 3].map(count => h('button', {
              key: 'c' + count,
              type: 'button',
              className: cn('seg-btn'),
              'aria-pressed': state.cols === count ? 'true' : 'false',
              onClick: () => setState(prev => ({ ...prev, cols: count })),
            }, String(count))),
          ),
          h('div', { className: cn('axis'), role: 'group', 'aria-label': t('axis.rows') },
            h('span', { className: cn('axis-label') }, t('axis.rows')),
            [1, 2, 3].map(count => h('button', {
              key: 'r' + count,
              type: 'button',
              className: cn('seg-btn'),
              'aria-pressed': state.rows === count ? 'true' : 'false',
              onClick: () => setState(prev => ({ ...prev, rows: count })),
            }, String(count))),
          ),
          h('span', { className: cn('spacer') }),
          notice === '' ? null : h('span', { className: cn('notice'), role: 'status' }, notice),
          h('button', {
            className: cn('action'),
            type: 'button',
            onClick: () => {
              setNotice('');
              setState(prev => ({ ...prev, cells: emptyCells() }));
            },
          }, t('page.clear')),
          h('button', {
            className: cn('action'),
            type: 'button',
            onClick: () => face.openConversation(),
          }, t('page.return')),
        ),
        h('div', {
          className: cn('grid'),
          style: {
            gridTemplateColumns: 'repeat(' + geometry.cols + ', minmax(0, 1fr))',
            gridTemplateRows: 'repeat(' + geometry.rows + ', minmax(0, 1fr))',
          },
        },
          // Every cell stays mounted: shrinking the layout hides panes instead of
          // tearing their Session scope and running-view subscription down.
          state.cells.map((sessionId, index) => h(PaneCell, {
            key: index,
            index,
            sessionId,
            hidden: index >= visibleCount,
            ids,
            rows,
            t,
            face,
            renderSlot,
            SessionProvider,
            onPick: assign,
            onCreate: create,
          })),
        ),
      );
    }

    /** The sidebar panel glyph: a four-pane grid. */
    function PaneIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 16;
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        'aria-hidden': true,
        focusable: false,
      },
        h('rect', { x: 1.6, y: 2.6, width: 12.8, height: 10.8, rx: 2 }),
        h('path', { d: 'M8 2.6v10.8M1.6 8h12.8' }),
      );
    }

    return {
      inject: ['sessions', 'slots', 'locale', 'layout'],
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, DICT), 'multi-pane: dictionaries');

        const face = {
          retain: sessionId => ctx.sessions.retain(sessionId, { source: SOURCE }),
          /**
           * Create a blank Session in the Workspace of `nearSessionId` (or of the
           * Conversation on screen). A workspace-less Session is attached to no
           * project and its composer stays inert, so a Workspace is required.
           */
          create: (nearSessionId) => {
            const list = ctx.sessions.list.getSnapshot();
            const nearest = nearSessionId !== null && nearSessionId !== undefined
              && list.byId[nearSessionId] !== undefined
              ? nearSessionId
              : face.currentSessionId();
            const cwd = nearest === undefined ? undefined : list.byId[nearest]?.cwd;
            const workspaceId = face.workspaceIdFor(cwd);
            if (workspaceId === undefined) {
              return Promise.reject(new Error('multi-pane: no Workspace is available'));
            }
            const uiWorkspace = ctx.get('uiWorkspace');
            if (uiWorkspace === undefined) {
              return Promise.reject(new Error('multi-pane: uiWorkspace service is unavailable'));
            }
            return uiWorkspace.connectWorkspace(workspaceId);
          },
          workspaceIdFor: (cwd) => {
            const items = ctx.get('workspaces')?.list?.getSnapshot?.()?.items ?? [];
            if (items.length === 0) return undefined;
            if (cwd !== undefined) {
              const exact = items.find(item => item.path === cwd);
              if (exact !== undefined) return exact.workspaceId;
            }
            return items[0].workspaceId;
          },
          currentSessionId: () => {
            const list = ctx.sessions.list.getSnapshot();
            for (const id of list.ids) {
              if ((list.byId[id]?.retainedBy?.mainView ?? 0) > 0) return id;
            }
            for (const row of Object.values(list.byId)) {
              if ((row?.retainedBy?.mainView ?? 0) > 0) return row.id;
            }
            return undefined;
          },
          openConversation: () => ctx.layout.selectPanel(null),
        };

        // The panel declares the Session-scoped slot its cells render; the
        // declaration is also what supplies the SessionProvider seat.
        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          children: {
            'multiPane.cell': { kind: 'single', scope: 'session' },
          },
          inject: () => ({ face }),
        }, MultiPanePage)), 'multi-pane: main panel');

        ctx.effect(() => ctx.slots.inject('multiPane.cell', () => ctx.slots.register({
          name: 'multiPane.cell',
        }, CellConversation)), 'multi-pane: cell conversation');

        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 1,
          label: () => t('panel.label'),
          locale: NS,
        }, PaneIcon)), 'multi-pane: sidebar entry');
      },
    };
  },
});
