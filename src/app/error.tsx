"use client";

import { errorCopy as copy } from "@/content/polish";
import styles from "./milestone.module.css";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className={styles.shell}>
      <div className={styles.heading}><h1>{copy.failed}</h1></div>
      <button type="button" className={styles.link} onClick={retry}>{copy.retry}</button>
    </div>
  );
}
