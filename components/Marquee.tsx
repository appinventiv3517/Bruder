import styles from "./Marquee.module.css";

/**
 * A band of large type that slides sideways as the page scrolls, two lines in
 * opposite directions. Decorative: the words repeat lines said elsewhere on
 * the page, so it is hidden from assistive technology.
 */
export function Marquee({ lines }: { lines: [string, string] }) {
  return (
    <div className={styles.band} data-scrub data-fx="off" aria-hidden="true">
      {lines.map((l, i) => (
        <p key={l} className={`${styles.row} ${i ? styles.reverse : ""}`}>
          {Array.from({ length: 4 }, (_, k) => (
            <span key={k}>
              {l}
              <i />
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
