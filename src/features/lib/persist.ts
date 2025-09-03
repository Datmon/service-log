export const PERSIST_KEY = "service-logs-state-v1";

export function loadState<T>(): T | undefined {
  try {
    const raw = localStorage.getItem(PERSIST_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

export function saveState<T>(state: T) {
  try {
    const raw = JSON.stringify(state);
    localStorage.setItem(PERSIST_KEY, raw);
  } catch {}
}

export function debounce<F extends (...args: any[]) => void>(fn: F, ms = 400) {
  let t: number | undefined;
  return (...args: Parameters<F>) => {
    if (t) window.clearTimeout(t);
    t = window.setTimeout(() => fn(...args), ms);
  };
}
