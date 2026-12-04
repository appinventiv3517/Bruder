import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm } from "./EnquiryForm";
import styles from "./enquire.module.css";

export const metadata: Metadata = {
  title: "Enquire",
  description: "Send your build, tow vehicle and plans to a Bruder advisor.",
};

export default function EnquirePage() {
  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.intro}>
        <p className="eyebrow">Enquire</p>
        <h1 className={styles.title}>Speak To Bruder</h1>
        <p className="lede">
          Tell us what you are considering and when. Your build and tow vehicle come with the enquiry, so an advisor can reply
          with a considered answer rather than a brochure.
        </p>
        <p className="hint">About two minutes. Fields are required unless marked optional.</p>
      </div>
      <Suspense fallback={<p>Loading the form.</p>}>
        <EnquiryForm />
      </Suspense>
    </div>
  );
}
