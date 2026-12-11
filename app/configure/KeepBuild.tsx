"use client";

import { forwardRef, useState } from "react";
import { CAPTURE, logLead, scoreLead } from "@/lib/leads";
import { REGION_CONTENT } from "@/lib/regions";
import { useRegion } from "@/components/RegionProvider";
import { Close } from "@/components/Icons";
import styles from "./configure.module.css";

export const EMAIL_KEY = "bruder-proto-build-email";

/**
 * Asks for an email so the build can be kept and resumed later. Shown when the
 * visitor saves, leaves the tab or moves to close it part way through.
 * The record is stored with the build for follow-up; the visitor is told only
 * that their build is saved.
 */
export const KeepBuild = forwardRef<
  HTMLDialogElement,
  { model: string; code: string; hasVehicle: boolean; reason: "save" | "leave"; onSaved: () => void; onClose: () => void }
>(function KeepBuild({ model, code, hasVehicle, reason, onSaved, onClose }, ref) {
  const { region } = useRegion();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter an email address in the format name@example.com.");
      document.getElementById("keep-email")?.focus();
      return;
    }
    const s = scoreLead("build", { hasBuild: true, hasVehicle });
    logLead({
      capture: "build",
      tier: s.tier,
      score: s.score,
      track: CAPTURE.build.track,
      route: REGION_CONTENT[region.id].route,
      region: region.id,
      model,
      context: `Saved build ${code}${consent ? ", may email" : ""}`,
      at: new Date().toISOString(),
    });
    window.localStorage.setItem(EMAIL_KEY, email.trim());
    setError("");
    onSaved();
  };

  return (
    <dialog ref={ref} className={styles.modal} aria-labelledby="keep-title" onClose={onClose}>
      <div className={styles.sheetHead}>
        <h2 id="keep-title">{reason === "save" ? "Save Your Build" : "Keep Your Build"}</h2>
        <button type="button" className={styles.closeBtn} onClick={() => (ref as React.RefObject<HTMLDialogElement>).current?.close()}>
          <Close />
          <span className="visually-hidden">Close</span>
        </button>
      </div>
      <p>
        {reason === "save"
          ? `Enter your email and we will keep your ${model} build, so you can open it again on any device.`
          : `Your ${model} build is not saved yet. Enter your email and we will keep it, so you can pick up where you left off.`}
      </p>
      <form noValidate onSubmit={submit} className={styles.loadForm}>
        <div className="field">
          <label htmlFor="keep-email">Email</label>
          <input
            id="keep-email"
            type="email"
            className="input"
            style={{ width: "100%" }}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "keep-email-err" : undefined}
          />
          {error && (
            <p id="keep-email-err" className="error">
              {error}
            </p>
          )}
        </div>
        <label className={styles.keepCheck}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>Bruder may email me about my build. I can unsubscribe at any time.</span>
        </label>
        <div className={styles.row}>
          <button type="submit" className="btn">
            Save my build
          </button>
          <button type="button" className="btn btn-text" onClick={() => (ref as React.RefObject<HTMLDialogElement>).current?.close()}>
            Not now
          </button>
        </div>
      </form>
    </dialog>
  );
});
