"use client";

import { usePathname } from "next/navigation";
import { CaptureForm } from "./Capture";
import styles from "./Subscribe.module.css";

/** The mailing list band above the footer on every page. The home page has its own. */
export function Subscribe() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <section className={styles.band} aria-labelledby="subscribe-title">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className="eyebrow">The community</p>
          <h2 id="subscribe-title" className={styles.title}>
            Belong Before You Buy
          </h2>
          <p className="lede">Owner journeys, new builds and invitations to events, a few times a year.</p>
        </div>
        <CaptureForm id="community" inline />
      </div>
    </section>
  );
}
