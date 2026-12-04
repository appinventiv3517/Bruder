import Link from "next/link";
import { Model } from "@/lib/data";
import { Media } from "./Media";
import styles from "./ModelCard.module.css";

export function ModelCard({ model, children }: { model: Model; children?: React.ReactNode }) {
  return (
    <article className={styles.card}>
      <Media slot="modelRender" kind="engineering" ratio="3 / 2" label={`${model.id} model image`} sizes="(max-width: 760px) 100vw, 33vw" />
      <div className={styles.body}>
        <p className={styles.family}>{model.family === "ADX" ? "ADX series" : "EXP series"}</p>
        <h3 className={styles.name}>
          <Link href={`/models/${model.slug}`} className={styles.link}>
            {model.id}
          </Link>
        </h3>
        <p className={styles.line}>{model.line}</p>
        <dl className={styles.facts}>
          <div>
            <dt>Sleeps</dt>
            <dd>{model.sleeps}</dd>
          </div>
          <div>
            <dt>Terrain</dt>
            <dd>{model.terrain}</dd>
          </div>
        </dl>
        {children}
      </div>
    </article>
  );
}
