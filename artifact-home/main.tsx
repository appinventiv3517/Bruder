/**
 * Home-only "coming soon" build: the home page alone, with the veiled hero,
 * every section and control shown as it is, and nothing clickable. No router
 * and no other pages. Built by scripts/build-home-artifact.mjs.
 */
import { createRoot } from "react-dom/client";
import "../app/globals.css";
import "./inert.css";
import { RegionProvider } from "@/components/RegionProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollFX } from "@/components/ScrollFX";
import { ComingSoonHero } from "@/components/ComingSoonHero";
import { HomeSections } from "@/components/HomeSections";
import { makeInert } from "./inert";

/* Storage can be unavailable in a sandboxed frame. Fall back to memory. */
(function ensureStorage() {
  try {
    const k = "__bruder_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
  } catch {
    const mem = new Map<string, string>();
    const store = {
      getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
      setItem: (k: string, v: string) => void mem.set(k, String(v)),
      removeItem: (k: string) => void mem.delete(k),
      clear: () => mem.clear(),
      key: (i: number) => [...mem.keys()][i] ?? null,
      get length() {
        return mem.size;
      },
    };
    try {
      Object.defineProperty(window, "localStorage", { value: store, configurable: true });
    } catch {
      /* nothing more we can do */
    }
  }
})();

makeInert();

function App() {
  return (
    <RegionProvider quiet>
      <Header />
      <main id="main" tabIndex={-1}>
        <ComingSoonHero />
        <HomeSections />
      </main>
      <Footer />
      <ScrollFX />
    </RegionProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
