import { LOGO } from "@/lib/assets";
import styles from "./Logo.module.css";

/**
 * Renders the supplied wordmark file untouched. Until the file is imported, it
 * shows a labelled placeholder. The wordmark is never redrawn in code.
 */
export function Logo({ variant = "onDark" }: { variant?: "onDark" | "onLight" }) {
  const src = LOGO[variant];
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="Bruder RV" className={styles.img} width={148} height={32} />;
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
