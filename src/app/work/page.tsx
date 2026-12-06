import WorkFrames from "@/components/WorkFrames";
import { workCopy } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";
import styles from "./work.module.css";

export const metadata = pageMetadata("/work");

export default function WorkPage() {
  return (
    <div className={styles.shell}>
      <div className={styles.intro}>
        <p>{workCopy.label}</p>
        <h1>{workCopy.heading} <em>{workCopy.emphasis}</em></h1>
      </div>
      <WorkFrames />
    </div>
  );
}
