import Link from "next/link";
import { PILLARS } from "@/lib/nav";
import { OFFICES, POLICIES, SOCIAL } from "@/lib/contact";
import { Facebook, Instagram, Phone, Pin, YouTube } from "./Icons";
import { Logo } from "./Logo";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo height={56} />
          <ul className={styles.social} aria-label="Social media">
            <li>
              <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram />
              </a>
            </li>
            <li>
              <a href={SOCIAL.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook />
              </a>
            </li>
            <li>
              <a href={SOCIAL.youtube} target="_blank" rel="noreferrer" aria-label="YouTube">
                <YouTube />
              </a>
            </li>
          </ul>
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
        <address className={styles.offices}>
          {OFFICES.map((c) => (
            <div key={c.country} className={styles.country}>
              <h2 className={styles.h}>{c.country}</h2>
              {c.offices.map((o, i) => (
                <div key={o.name ?? i} className={styles.office}>
                  {o.name && <h3 className={styles.place}>{o.name}</h3>}
                  {o.address && (
                    <p className={styles.row}>
                      <Pin />
                      <span>{o.address}</span>
                    </p>
                  )}
                  {o.phones?.map((t) => (
                    <p key={t.tel} className={styles.row}>
                      <Phone />
                      <a href={`tel:${t.tel}`}>{t.label}</a>
                    </p>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </address>
      </div>
      <div className={`container ${styles.legal}`}>
        <p>&copy; 2026 Bruder RV. All rights reserved.</p>
        <p>
          <a href={POLICIES.terms} target="_blank" rel="noreferrer">
            Terms &amp; Conditions
          </a>
        </p>
        <p>
          <a href={POLICIES.privacy} target="_blank" rel="noreferrer">
            Privacy Policy
          </a>
        </p>
      </div>
    </footer>
  );
}
