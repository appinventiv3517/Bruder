"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Chevron } from "./Icons";
import styles from "./LanguagePicker.module.css";

/**
 * Language picker, shown for review only. Choosing a language changes the code
 * shown in the header and nothing else: the prototype is not translated.
 */

type Lang = { code: string; name: string; flag: () => ReactNode };

const star = (cx: number, cy: number, r: number, turn = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = ((i * 36 - 90 + turn) * Math.PI) / 180;
    const d = i % 2 ? r * 0.382 : r;
    return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

const Stripes = ({ colours, vertical }: { colours: string[]; vertical?: boolean }) => (
  <>
    {colours.map((c, i) =>
      vertical ? (
        <rect key={i} x={(30 / colours.length) * i} y={0} width={30 / colours.length + 0.2} height={20} fill={c} />
      ) : (
        <rect key={i} x={0} y={(20 / colours.length) * i} width={30} height={20 / colours.length + 0.2} fill={c} />
      ),
    )}
  </>
);

const LANGS: Lang[] = [
  {
    code: "EN",
    name: "English",
    flag: () => (
      <>
        <rect width="30" height="20" fill="#012169" />
        <path d="M0 0L30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
        <path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.6" />
        <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6" />
        <path d="M15 0v20M0 10h30" stroke="#C8102E" strokeWidth="3.4" />
      </>
    ),
  },
  {
    code: "AR",
    name: "Arabic",
    flag: () => (
      <>
        <rect width="30" height="20" fill="#007A3D" />
        <circle cx="15" cy="10" r="5.6" fill="none" stroke="#fff" strokeWidth="1.1" />
        <circle cx="15" cy="10" r="2.6" fill="#fff" />
      </>
    ),
  },
  {
    code: "ZH",
    name: "Chinese (Simplified)",
    flag: () => (
      <>
        <rect width="30" height="20" fill="#DE2910" />
        <polygon points={star(5, 5, 3)} fill="#FFDE00" />
        <polygon points={star(10, 2, 1, 23)} fill="#FFDE00" />
        <polygon points={star(12, 4, 1, 45)} fill="#FFDE00" />
        <polygon points={star(12, 7, 1, 70)} fill="#FFDE00" />
        <polygon points={star(10, 9, 1, 20)} fill="#FFDE00" />
      </>
    ),
  },
  { code: "FR", name: "French", flag: () => <Stripes vertical colours={["#002395", "#FFFFFF", "#ED2939"]} /> },
  { code: "DE", name: "German", flag: () => <Stripes colours={["#000000", "#DD0000", "#FFCE00"]} /> },
  { code: "IT", name: "Italian", flag: () => <Stripes vertical colours={["#009246", "#FFFFFF", "#CE2B37"]} /> },
  {
    code: "PT",
    name: "Portuguese",
    flag: () => (
      <>
        <rect width="12" height="20" fill="#006600" />
        <rect x="12" width="18" height="20" fill="#FF0000" />
        <circle cx="12" cy="10" r="4" fill="#FFE000" />
        <circle cx="12" cy="10" r="2.4" fill="#FF0000" stroke="#fff" strokeWidth="0.6" />
      </>
    ),
  },
  {
    code: "ES",
    name: "Spanish",
    flag: () => (
      <>
        <rect width="30" height="20" fill="#AA151B" />
        <rect y="5" width="30" height="10" fill="#F1BF00" />
      </>
    ),
  },
];

function Flag({ lang }: { lang: Lang }) {
  const F = lang.flag;
  return (
    <svg className={styles.flag} viewBox="0 0 30 20" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <F />
    </svg>
  );
}

const KEY = "bruder-proto-language";

export function LanguagePicker({ up = false, labelled = false }: { up?: boolean; labelled?: boolean }) {
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    const i = LANGS.findIndex((l) => l.code === window.localStorage.getItem(KEY));
    if (i > 0) setCurrent(i);
  }, []);

  useEffect(() => {
    if (!open) return;
    setActive(current);
    list.current?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, current]);

  useEffect(() => {
    if (open) list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (i: number) => {
    setCurrent(i);
    setOpen(false);
    window.localStorage.setItem(KEY, LANGS[i].code);
    button.current?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const last = LANGS.length - 1;
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((a) => Math.min(last, a + 1)),
      ArrowUp: () => setActive((a) => Math.max(0, a - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => {
        setOpen(false);
        button.current?.focus();
      },
    };
    if (e.key === "Tab") return setOpen(false);
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      move();
    }
  };

  const lang = LANGS[current];
  return (
    <div ref={root} className={`${styles.picker} ${labelled ? styles.labelled : ""}`}>
      <button
        ref={button}
        type="button"
        className={styles.face}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`Language: ${lang.name}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <Flag lang={lang} />
        <span className={styles.code}>{labelled ? lang.name : lang.code}</span>
        <Chevron size={12} dir={open ? "up" : "down"} />
      </button>
      {open && (
        <div className={`${styles.pop} ${up ? styles.up : ""}`}>
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label="Language"
            aria-activedescendant={`${id}-${active}`}
            className={styles.list}
            onKeyDown={onKey}
          >
            {LANGS.map((l, i) => (
              <li
                key={l.code}
                id={`${id}-${i}`}
                data-i={i}
                role="option"
                aria-selected={i === current}
                className={`${styles.option} ${i === active ? styles.active : ""}`}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(i)}
              >
                <Flag lang={l} />
                <span>{l.name}</span>
              </li>
            ))}
          </ul>
          <p className={styles.note}>Preview only. The site stays in English for now.</p>
        </div>
      )}
    </div>
  );
}
