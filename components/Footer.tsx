import Link from "next/link";
import { PILLARS } from "@/lib/nav";
import { MODELS } from "@/lib/data";
import { Logo } from "./Logo";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo />
          <p className={styles.small}>
            UI prototype for the Bruder RV website revamp. All figures, vehicles, prices and rules are demo data. This is not
            bruderrv.com.
          </p>
        </div>
        <nav aria-label="Pillars">
          <h2 className={styles.h}>Explore</h2>
          <ul>
            {PILLARS.map((p) => (
              <li key={p.slug}>
                <Link href={`/pillars/${p.slug}`}>{p.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Models">
          <h2 className={styles.h}>Models</h2>
          <ul>
            {MODELS.map((m) => (
              <li key={m.id}>
                <Link href={`/models/${m.slug}`}>{m.id}</Link>
              </li>
            ))}
            <li>
              <Link href="/models#compare">Compare models</Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Next steps">
          <h2 className={styles.h}>Next steps</h2>
          <ul>
            <li>
              <Link href="/configure">Configure a build</Link>
            </li>
            <li>
              <Link href="/enquire">Make an enquiry</Link>
            </li>
            <li>
              <Link href="/enquire?intent=advisor">Speak to an advisor</Link>
            </li>
            <li>
              <Link href="/reserve">Reserve a build slot</Link>
            </li>
            <li>
              <Link href="/notes">Project notes and open questions</Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className={`container ${styles.legal}`}>
        <p>Prototype build, 4 Dec 2026. Tow results are provisional and are not a safety or legal certification.</p>
      </div>
    </footer>
  );
}
