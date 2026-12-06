import Link from "next/link";
import { errorCopy as copy } from "@/content/polish";
import styles from "./milestone.module.css";

export default function NotFound() {
  return (
    <div className={styles.shell}>
      <div className={styles.heading}><h1>{copy.missing}</h1></div>
      <Link className={styles.link} href="/">{copy.home}</Link>
    </div>
  );
}
