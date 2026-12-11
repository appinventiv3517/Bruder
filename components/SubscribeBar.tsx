"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CAPTURE, logLead, scoreLead } from "@/lib/leads";
import { useRegion } from "./RegionProvider";
import { Close } from "./Icons";
import styles from "./SubscribeBar.module.css";

const SEEN = "bruder-proto-explored";
const DONE = "bruder-proto-bar-done";

/**
 * A slim subscribe bar under the navigation, shown on the home page once the
 * visitor has come back to it after exploring other pages.
 */
export function SubscribeBar() {
  const pathname = usePathname();
  const { region } = useRegion();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    if (pathname !== "/") {
      window.sessionStorage.setItem(SEEN, "1");
      setShow(false);
      return;
    }
    setShow(!!window.sessionStorage.getItem(SEEN) && !window.localStorage.getItem(DONE));
  }, [pathname]);

  if (!show) return null;

  const close = () => {
    window.localStorage.setItem(DONE, "1");
    setShow(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter an email address in the format name@example.com.");
      return;
    }
    const s = scoreLead("community", {});
    logLead({ capture: "community", tier: s.tier, score: s.score, track: CAPTURE.community.track, route: "Brand marketing", region: region.id, context: "Home page bar", at: new Date().toISOString() });
    window.localStorage.setItem(DONE, "1");
    setError("");
    setJoined(true);
  };

  return (
    <div className={styles.bar} role="region" aria-label="Subscribe">
      {joined ? (
        <p className={styles.text} role="status">
          Thank you. You will hear about new builds and owner journeys first.
        </p>
      ) : (
        <form className={styles.form} noValidate onSubmit={submit}>
          <p className={styles.text}>
            <strong>Belong before you buy.</strong> New builds, owner journeys and event invitations by email.
          </p>
          <label htmlFor="bar-email" className="visually-hidden">
            Email
          </label>
          <input
            id="bar-email"
            type="email"
            className={styles.input}
            placeholder="Email address"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "bar-email-err" : undefined}
          />
          <button type="submit" className={`btn ${styles.join}`}>
            Join
          </button>
          {error && (
            <p id="bar-email-err" className={styles.error}>
              {error}
            </p>
          )}
        </form>
      )}
      <button type="button" className={styles.close} onClick={close}>
        <Close size={16} />
        <span className="visually-hidden">Dismiss</span>
      </button>
    </div>
  );
}
