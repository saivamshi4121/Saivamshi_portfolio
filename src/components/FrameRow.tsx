import Link from "next/link";
import { workCopy, type Project } from "@/content/projects";
import styles from "@/app/work/work.module.css";

export function FrameExif({ project }: { project: Project }) {
  const { fields } = workCopy;

  return (
    <dl className={styles.exif}>
      <div><dt>{fields.stack}</dt><dd>{project.stack.join(" / ")}</dd></div>
      <div><dt>{fields.role}</dt><dd>{project.role}</dd></div>
      <div><dt>{fields.year}</dt><dd>{project.year}</dd></div>
    </dl>
  );
}

export default function FrameRow({ project, number }: { project: Project; number: string }) {
  const headingId = `frame-${project.slug}`;

  return (
    <Link className={styles.frame} href={`/work/${project.slug}`} aria-labelledby={headingId}>
      <span className={styles.number} aria-hidden="true">{number}</span>
      <div className={styles.frameCopy}>
        <h2 id={headingId}>{project.title}</h2>
        <p>{project.tagline}</p>
      </div>
      <FrameExif project={project} />
      <span className={styles.arrow} aria-hidden="true">↗</span>
    </Link>
  );
}
