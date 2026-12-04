import type { Metadata } from "next";
import { RangeExplorer } from "./RangeExplorer";
import styles from "./models.module.css";

export const metadata: Metadata = {
  title: "Models and compare",
  description: "Compare the six Bruder models by capability, mass and layout, and choose where to start your build.",
};

export default function ModelsPage() {
  return (
    <>
      <section className={`container ${styles.head}`} aria-labelledby="models-title">
        <p className="eyebrow">The Machines</p>
        <h1 id="models-title">Models And Compare</h1>
        <p className="lede">
          Six models across the ADX and EXP series. Filter by how you travel, compare up to three side by side, and see which
          could suit your tow vehicle before you configure.
        </p>
      </section>
      <RangeExplorer />
    </>
  );
}
