import { TowState } from "@/lib/build";

type P = { size?: number; className?: string };

export function StateIcon({ state, size = 20, className }: P & { state: TowState }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": true, focusable: false, className } as const;
  if (state === "ok")
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
        <path d="M7.5 12.5l3 3 6-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
      </svg>
    );
  if (state === "check")
    return (
      <svg {...common}>
        <path d="M12 3l10 18H2L12 3z" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
        <path d="M12 10v5M12 17.5v1.5" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M8 2h8l6 6v8l-6 6H8l-6-6V8l6-6z" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Chevron({ size = 16, dir = "right" }: P & { dir?: "right" | "left" | "down" | "up" }) {
  const r = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ transform: `rotate(${r}deg)` }}>
      <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

export function Plus({ size = 16 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function Tick({ size = 16 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8.5l3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="1.8" fill="none" />
    </svg>
  );
}

export function Close({ size = 18 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function Info({ size = 16 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.4" fill="none" />
      <path d="M8 7v4.5M8 4.5v1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function Sound({ on, size = 18 }: P & { on: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor" />
      {on ? (
        <path d="M13 7a4 4 0 010 6M15.5 5a7 7 0 010 10" stroke="currentColor" strokeWidth="1.5" fill="none" />
      ) : (
        <path d="M13 7.5l5 5M18 7.5l-5 5" stroke="currentColor" strokeWidth="1.5" />
      )}
    </svg>
  );
}

export function Globe({ size = 16 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.2">
      <circle cx="8" cy="8" r="6.4" />
      <path d="M1.6 8h12.8M8 1.6c1.9 1.8 2.8 3.9 2.8 6.4S9.9 12.6 8 14.4M8 1.6C6.1 3.4 5.2 5.5 5.2 8s.9 4.6 2.8 6.4" />
    </svg>
  );
}

export function Instagram({ size = 20 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Facebook({ size = 20 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M13.6 21.5v-8.6h2.9l.45-3.4H13.6V7.35c0-1 .28-1.65 1.7-1.65h1.8V2.65a24 24 0 00-2.6-.15c-2.6 0-4.4 1.6-4.4 4.5v2.5H7.2v3.4h2.9v8.6z" fill="currentColor" />
    </svg>
  );
}

export function YouTube({ size = 20 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 4.5h14a4 4 0 014 4v7a4 4 0 01-4 4H5a4 4 0 01-4-4v-7a4 4 0 014-4zM9.7 8.2v7.6l6.5-3.8z" fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export function Phone({ size = 16 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6.6 2.5l3.2 1 1.2 4.6-2.3 2a13 13 0 005.2 5.2l2-2.3 4.6 1.2 1 3.2-2 3.6c-9 .6-16.6-7-16.5-16.5z" fill="currentColor" />
    </svg>
  );
}

export function Pin({ size = 16 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2a7.5 7.5 0 00-7.5 7.5C4.5 15 12 22 12 22s7.5-7 7.5-12.5A7.5 7.5 0 0012 2zm0 10.2a2.8 2.8 0 110-5.6 2.8 2.8 0 010 5.6z" fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
