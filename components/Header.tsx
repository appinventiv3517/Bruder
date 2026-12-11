"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { REGIONS, RegionId } from "@/lib/data";
import { PILLARS } from "@/lib/nav";
import { useRegion } from "./RegionProvider";
import { Logo } from "./Logo";
import { LanguagePicker } from "./LanguagePicker";
import { SubscribeBar } from "./SubscribeBar";
import { isSupported, subscribe, toggle } from "@/lib/ambient";
import { Chevron, Close, Globe, Sound } from "./Icons";
import styles from "./Header.module.css";

/** The region as a compact globe and short name; the native select sits over it, unseen, so the platform picker opens. */
function RegionPicker({ id }: { id: string }) {
  const { region, setRegion } = useRegion();
  return (
    <div className={styles.picker}>
      <span className={styles.pickerFace} aria-hidden="true">
        <Globe />
        {region.short}
        <Chevron size={12} dir="down" />
      </span>
      <label htmlFor={id} className="visually-hidden">
        Region
      </label>
      <select id={id} className={styles.pickerSelect} value={region.id} onChange={(e) => setRegion(e.target.value as RegionId)}>
        {REGIONS.map((r) => (
          <option key={r.id} value={r.id}>
            {r.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function RegionSelect({ id }: { id: string }) {
  const { region, setRegion } = useRegion();
  return (
    <div className={styles.region}>
      <label htmlFor={id} className={styles.regionLabel}>
        Region
      </label>
      <select id={id} className={`select ${styles.regionSelect}`} value={region.id} onChange={(e) => setRegion(e.target.value as RegionId)}>
        {REGIONS.map((r) => (
          <option key={r.id} value={r.id}>
            {r.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SoundToggle({ labelled = false }: { labelled?: boolean }) {
  const [on, setOn] = useState(false);
  const [ok, setOk] = useState(true);
  useEffect(() => {
    setOk(isSupported());
    return subscribe(setOn);
  }, []);
  if (!ok) return null;
  return (
    <button
      type="button"
      className={`${styles.iconBtn} ${on ? styles.playing : ""}`}
      aria-pressed={on}
      onClick={toggle}
      title={on ? "Turn the ambient soundtrack off" : "Play the ambient soundtrack"}
    >
      <Sound on={on} />
      <span className={styles.levels} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className={labelled ? styles.iconLabel : "visually-hidden"}>Ambient sound</span>
    </button>
  );
}

function RegionNotice() {
  const { region, detected, confirm } = useRegion();
  if (!detected) return null;
  return (
    <div className={styles.notice} role="status">
      <p>
        Showing models, terms and contacts for <strong>{region.label}</strong>, based on your time zone.
      </p>
      <div className={styles.noticeTools}>
        <RegionPicker id="region-notice" />
        <button type="button" className={`btn btn-ghost ${styles.keep}`} onClick={confirm}>
          Keep {region.short}
        </button>
      </div>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const isConfigurator = pathname.startsWith("/configure");
  // Full-bleed pages: the header floats over the picture until the reader scrolls.
  const overlay = pathname === "/" || pathname.startsWith("/models/") || pathname === "/tow-match";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const first = panel.current?.querySelector<HTMLElement>("a, button, select");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Publish the header's live height (it grows while the region notice shows),
  // so sticky panels below it can sit clear of it.
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const root = document.documentElement;
    const set = () => root.style.setProperty("--chrome-h", `${Math.round(el.getBoundingClientRect().height)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--chrome-h");
    };
  }, []);

  return (
    <header ref={headerRef} className={`${styles.header} ${isConfigurator ? styles.solid : ""} ${overlay ? styles.overlay : ""} ${overlay && !scrolled && !open ? styles.clear : ""}`}>
      <div className={styles.bar} data-header-bar="">
        <Link href="/" className={styles.logo} aria-label="Bruder RV home">
          <Logo />
        </Link>

        <nav aria-label="Primary" className={styles.nav}>
          <ul>
            {PILLARS.map((p) => {
              const href = `/pillars/${p.slug}`;
              const current = pathname === href;
              return (
                <li key={p.slug}>
                  <Link href={href} aria-current={current ? "page" : undefined}>
                    {p.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.tools}>
          <div className={styles.utility}>
            <RegionPicker id="region-desktop" />
            <LanguagePicker />
            <SoundToggle />
          </div>
          <span className={styles.divider} aria-hidden="true" />
          <Link href="/tow-match" className={styles.textLink} aria-current={pathname === "/tow-match" ? "page" : undefined}>
            Tow-Match
          </Link>
          <Link href="/configure" className={styles.textLink} aria-current={isConfigurator ? "page" : undefined}>
            Configure
          </Link>
          <Link href="/enquire" className={`btn ${styles.cta}`}>
            Enquire
          </Link>
          <button
            ref={menuBtn}
            type="button"
            className={styles.menuBtn}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
          >
            <span className={styles.burger} aria-hidden="true" />
            Menu
          </button>
        </div>
      </div>

      <SubscribeBar />
      <RegionNotice />

      <div
        id="site-menu"
        ref={panel}
        className={styles.panel}
        hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <div className={styles.panelTop}>
          <Logo />
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => {
              setOpen(false);
              menuBtn.current?.focus();
            }}
          >
            <Close />
            <span className={styles.iconLabel}>Close</span>
          </button>
        </div>
        <nav aria-label="Primary mobile">
          <ul className={styles.panelNav}>
            {PILLARS.map((p) => (
              <li key={p.slug}>
                <Link href={`/pillars/${p.slug}`}>{p.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/models">Models and compare</Link>
            </li>
            <li>
              <Link href="/tow-match">Tow-Match</Link>
            </li>
            <li>
              <Link href="/configure">Spec your build</Link>
            </li>
            <li>
              <Link href="/notes">Project notes</Link>
            </li>
          </ul>
        </nav>
        <div className={styles.panelTools}>
          <RegionSelect id="region-mobile" />
          <LanguagePicker up labelled />
          <SoundToggle labelled />
        </div>
        <div className={styles.panelCtas}>
          <Link href="/tow-match" className="btn btn-ghost">
            Tow-Match
          </Link>
          <Link href="/configure" className="btn btn-ghost">
            Configure
          </Link>
          <Link href="/enquire" className="btn">
            Enquire
          </Link>
        </div>
      </div>
    </header>
  );
}
