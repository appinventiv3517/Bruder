/**
 * Hash router for the artifact build. The artifact frame passes only plain
 * #name hashes, so each route is a name such as #configure or #model-exp-7,
 * and query parameters are held in memory.
 */
import { useSyncExternalStore } from "react";

export interface RouteState {
  name: string;
  path: string;
  query: string;
  anchor: string;
  /** Bumped on every navigation so pages remount, even on the same route. */
  key: number;
}

const ROUTES: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
  [/^\/$/, () => "home"],
  [/^\/models$/, () => "models"],
  [/^\/models\/([a-z0-9-]+)$/, (m) => `model-${m[1]}`],
  [/^\/pillars\/([a-z0-9-]+)$/, (m) => `pillar-${m[1]}`],
  [/^\/(configure|enquire|notes|tow-match|reserve)$/, (m) => m[1]],
];

export function nameToPath(name: string): string | null {
  if (!name || name === "home") return "/";
  if (["models", "configure", "enquire", "notes", "tow-match", "reserve"].includes(name)) return `/${name}`;
  if (name.startsWith("model-")) return `/models/${name.slice(6)}`;
  if (name.startsWith("pillar-")) return `/pillars/${name.slice(7)}`;
  return null;
}

export function hrefToName(href: string): { name: string; path: string; query: string; anchor: string } | null {
  const [beforeHash, anchor = ""] = href.split("#");
  const [path = "/", query = ""] = beforeHash.split("?");
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) return { name: fn(m), path, query, anchor };
  }
  return null;
}

let state: RouteState = (() => {
  const name = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  const path = nameToPath(name) ?? "/";
  return { name: hrefToName(path)!.name, path, query: "", anchor: "", key: 0 };
})();

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function navigate(href: string) {
  const r = hrefToName(href);
  if (!r) return;
  state = { ...r, key: state.key + 1 };
  const hash = `#${r.name}`;
  if (window.location.hash !== hash) {
    try {
      history.pushState(null, "", hash);
    } catch {
      /* some frames refuse pushState; the in-memory route still changes */
    }
  }
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => {
    const name = window.location.hash.slice(1);
    const path = nameToPath(name);
    // Ignore in-page anchors such as #main.
    if (!path || name === state.name) return;
    state = { name, path, query: "", anchor: "", key: state.key + 1 };
    emit();
  });
  window.addEventListener("popstate", () => {
    const name = window.location.hash.slice(1) || "home";
    const path = nameToPath(name);
    if (!path || name === state.name) return;
    state = { name, path, query: "", anchor: "", key: state.key + 1 };
    emit();
  });
}

export function useRoute() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}
