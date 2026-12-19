/**
 * App-owned history entries, not URLs or saved progress.
 * Keep snapshot data JSON-safe (view and optional stable routeKey, filters,
 * temporary session, scroll/focus hints). Never include credentials or input
 * unrelated to this app. Restore synchronously; writes in onRestore are ignored.
 */
export const ROUTE_HISTORY_SLOT = 'a1-verben.routes.v16';
const VERSION = 1;

function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function copySnapshot(snapshot) {
  if (!isRecord(snapshot) || typeof snapshot.view !== 'string' || !snapshot.view.trim()) return null;
  if ('routeKey' in snapshot && (typeof snapshot.routeKey !== 'string' || !snapshot.routeKey.trim())) return null;
  try { return JSON.parse(JSON.stringify(snapshot)); } catch { return null; }
}

export function createRouteHistory(win, {onRestore = () => {}} = {}) {
  const {history, location} = win;
  // The application never changes the URL; bind entries to the exact document
  // route, so an unrelated page, URL or native hash entry cannot be restored here.
  const page = location.href;
  let active = false, disposed = false, restoring = false;

  function read(state) {
    if (location.href !== page || !isRecord(state)) return null;
    const entry = state[ROUTE_HISTORY_SLOT];
    return entry?.version === VERSION && entry.page === page ? copySnapshot(entry.snapshot) : null;
  }
  function write(method, snapshot) {
    if (!active || disposed || restoring || location.href !== page) return false;
    const state = history.state;
    // History.state is shared. If another owner uses a scalar or array,
    // do not overwrite it just to make room for our slot.
    if (state != null && !isRecord(state)) return false;
    const next = copySnapshot(snapshot);
    if (!next) return false;
    const previous = read(state);
    if (method === 'pushState' && !previous) return false;
    if (method === 'pushState' && previous.view === next.view &&
        (previous.routeKey ?? previous.view) === (next.routeKey ?? next.view)) method = 'replaceState';
    if (method === 'replaceState' && previous && JSON.stringify(previous) === JSON.stringify(next)) return true;
    try {
      history[method]({...state, [ROUTE_HISTORY_SLOT]: {version: VERSION, page, snapshot: next}}, '');
      return true;
    } catch {
      // E.g. an embedded browser denies a history write. The UI still works.
      return false;
    }
  }
  function pop(event) {
    if (disposed || !active || restoring) return;
    const next = read(event.state);
    if (!next) return;
    restoring = true;
    try { onRestore(next); } finally { restoring = false; }
  }

  return Object.freeze({
    init(snapshot) {
      if (active || disposed) return false;
      active = true;
      if (!write('replaceState', snapshot)) { active = false; return false; }
      win.addEventListener('popstate', pop);
      return true;
    },
    push(snapshot) { return write('pushState', snapshot); },
    replace(snapshot) {
      // Don't claim an unrelated entry after native Back or Forward.
      return !!read(history.state) && write('replaceState', snapshot);
    },
    dispose() {
      disposed = true;
      if (active) win.removeEventListener('popstate', pop);
      active = false;
    }
  });
}
