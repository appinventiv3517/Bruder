"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { REGIONS, RegionId } from "@/lib/data";
import { PILLARS } from "@/lib/nav";
import { useRegion } from "./RegionProvider";
import { Logo } from "./Logo";
import { Close, Sound } from "./Icons";
import styles from "./Header.module.css";

function RegionSelect({ id }: { id: string }) {
  const { region, setRegion } = useRegion();
  return (
    <div className={styles.region}>
      <label htmlFor={id} className={styles.regionLabel}>
        Region
      </label>
      <select id={id} className={styles.regionSelect} value={region.id} onChange={(e) => setRegion(e.target.value as RegionId)}>
        {REGIONS.map((r) => (
          <option key={r.id} value={r.id}>
            {r.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SoundToggle() {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      className={styles.iconBtn}
      aria-pressed={on}
      onClick={() => setOn(!on)}
      title="Ambient sound placeholder. No audio file is loaded."
    >
      <Sound on={on} />
      <span className={styles.iconLabel}>{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const isConfigurator = pathname.startsWith("/configure");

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

  return (
    <header className={`${styles.header} ${isConfigurator ? styles.solid : ""}`}>
      <div className={styles.bar}>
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
          <RegionSelect id="region-desktop" />
          <SoundToggle />
          <Link href="/configure" className={`btn btn-ghost ${styles.cta}`}>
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
              <Link href="/notes">Project notes</Link>
            </li>
          </ul>
        </nav>
        <div className={styles.panelTools}>
          <RegionSelect id="region-mobile" />
          <SoundToggle />
        </div>
        <div className={styles.panelCtas}>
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
