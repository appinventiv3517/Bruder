import Image from "next/image";
import { imageFor } from "@/lib/assets";
import styles from "./Media.module.css";

interface Props {
  slot: string;
  /** Engineering imagery uses hard corners; lifestyle and detail slightly rounded. */
  kind?: "engineering" | "lifestyle";
  ratio?: string;
  priority?: boolean;
  className?: string;
  /** Override the placeholder description. */
  label?: string;
  sizes?: string;
  /** Hide the placeholder caption (for very small thumbnails). */
  compact?: boolean;
}

export function Media({ slot, kind = "lifestyle", ratio = "16 / 9", priority, className, label, sizes = "100vw", compact }: Props) {
  const img = imageFor(slot);
  const cls = [styles.media, kind === "engineering" ? styles.eng : styles.life, className].filter(Boolean).join(" ");

  if (img.src) {
    return (
      <div className={cls} style={{ aspectRatio: ratio }} data-media="">
        <Image src={img.src} alt={img.alt} fill sizes={sizes} priority={priority} className={styles.img} data-subject={img.file} />
        {img.note && !compact && <span className={styles.note}>{img.note}</span>}
      </div>
    );
  }

  return (
    <div className={`${cls} ${styles.placeholder} ${styles[img.tone]}`} style={{ aspectRatio: ratio }} data-media="" role="img" aria-label={`Image placeholder: ${label ?? img.alt}`}>
      {!compact && (
        <span className={styles.caption} aria-hidden="true">
          <span className={styles.kicker}>Image placeholder</span>
          <span>{label ?? img.alt}</span>
          <span className={styles.src}>{img.source}</span>
        </span>
      )}
    </div>
  );
}
