import type { WorkspacePersistedState } from "../types/bill";

const STORAGE_KEY = "splitsky_workspace_v2";
const TAB_SENTINEL_KEY = "splitsky_tab_active";

/**
 * FR-31: Client-side persistence using localStorage during active tab (survives F5 refresh),
 * while automatically clearing old data when the browser/tab was closed and reopened
 * (detected via sessionStorage sentinel).
 */
export function loadWorkspaceWithLifecycle(): Partial<WorkspacePersistedState> | null {
  try {
    const isTabAlive = window.sessionStorage.getItem(TAB_SENTINEL_KEY);

    if (!isTabAlive) {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem("splitsky_session_v1");
      window.sessionStorage.setItem(TAB_SENTINEL_KEY, "1");
      return null;
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    return JSON.parse(raw) as Partial<WorkspacePersistedState>;
  } catch {
    return null;
  }
}

export function saveWorkspaceToStorage(state: WorkspacePersistedState): void {
  try {
    window.sessionStorage.setItem(TAB_SENTINEL_KEY, "1");
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private mode storage restrictions gracefully
  }
}

export function clearWorkspaceStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
