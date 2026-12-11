/**
 * Artifact entry: renders the same pages and components as the Next.js app
 * as one hash-routed page, so the prototype can be hosted as a claude.ai
 * artifact. Built by scripts/build-artifact.mjs.
 */
import { Component, ReactNode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "../app/globals.css";
import { RegionProvider } from "@/components/RegionProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Subscribe } from "@/components/Subscribe";
import { ScrollFX } from "@/components/ScrollFX";
import Home from "../app/page";
import ModelsPage from "../app/models/page";
import { ModelView } from "../app/models/[slug]/ModelView";
import { PillarView } from "../app/pillars/[slug]/PillarView";
import ConfigurePage from "../app/configure/page";
import EnquirePage from "../app/enquire/page";
import NotesPage from "../app/notes/page";
import TowMatchPage from "../app/tow-match/page";
import ReservePage from "../app/reserve/page";
import { MODELS } from "@/lib/data";
import { PILLARS } from "@/lib/nav";
import { useRoute } from "./router";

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

class Boundary extends Component<{ children: ReactNode; resetKey: number }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(prev: { resetKey: number }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }
  render() {
    if (this.state.failed)
      return (
        <section className="container section">
          <h1>Page Not Found</h1>
          <p className="lede">
            This page does not exist in the prototype. <a href="#home">Return home</a>.
          </p>
        </section>
      );
    return this.props.children;
  }
}

const TITLES: Record<string, string> = {
  home: "Bruder RV | Off-road trailers and campers",
  models: "Models and compare | Bruder RV",
  configure: "Configure | Bruder RV",
  enquire: "Enquire | Bruder RV",
  notes: "Project notes | Bruder RV",
  "tow-match": "Tow-Match | Bruder RV",
  reserve: "Reserve a build slot | Bruder RV",
};

function titleFor(name: string) {
  if (TITLES[name]) return TITLES[name];
  if (name.startsWith("model-")) return `${MODELS.find((m) => m.slug === name.slice(6))?.id ?? "Model"} | Bruder RV`;
  if (name.startsWith("pillar-")) return `${PILLARS.find((p) => p.slug === name.slice(7))?.label ?? "Explore"} | Bruder RV`;
  return "Bruder RV";
}

function Page({ name }: { name: string }) {
  if (name === "home") return <Home />;
  if (name === "models") return <ModelsPage />;
  if (name === "configure") return <ConfigurePage />;
  if (name === "enquire") return <EnquirePage />;
  if (name === "notes") return <NotesPage />;
  if (name === "tow-match") return <TowMatchPage />;
  if (name === "reserve") return <ReservePage />;
  if (name.startsWith("model-")) return <ModelView slug={name.slice(6)} />;
  if (name.startsWith("pillar-")) return <PillarView slug={name.slice(7)} />;
  throw new Error("Not found");
}

function App() {
  const route = useRoute();

  useEffect(() => {
    document.title = titleFor(route.name);
    if (route.key === 0) return;
    requestAnimationFrame(() => {
      const target = route.anchor ? document.getElementById(route.anchor) : null;
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
      document.getElementById("main")?.focus({ preventScroll: true });
    });
  }, [route]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <RegionProvider>
        <Header />
        <main id="main" tabIndex={-1}>
          <Boundary resetKey={route.key}>
            <Page key={`${route.name}?${route.query}#${route.key}`} name={route.name} />
          </Boundary>
        </main>
        <Subscribe />
        <Footer />
        <ScrollFX />
      </RegionProvider>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
