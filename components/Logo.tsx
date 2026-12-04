import { LOGO } from "@/lib/assets";
import styles from "./Logo.module.css";

/**
 * Renders the supplied wordmark file untouched. The wordmark is never redrawn
 * or recoloured in code.
 */
export function Logo({ variant = "onDark", height = 28 }: { variant?: "onDark" | "onLight"; height?: number }) {
  const src = LOGO[variant];
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="Bruder" className={styles.img} width={Math.round(height * LOGO.ratio)} height={height} />;
  }
  return (
    <span className={styles.placeholder} title="Logo file not yet imported. See Project notes.">
      <span className={styles.name}>Bruder RV</span>
      <span className={styles.note} aria-hidden="true">
        logo file pending
      </span>
    </span>
  );
}
