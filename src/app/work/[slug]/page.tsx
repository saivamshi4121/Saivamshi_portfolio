import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Figure, type FigureProps } from "@/components/CaseStudyMedia";
import ShareTrigger from "@/components/ShareTrigger";
import { shareCopy } from "@/content/share";
import ReadingProgress from "@/components/ReadingProgress";
import { caseStudyCopy } from "@/content/case-study-copy";
import { projects, workCopy } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";
import workStyles from "../work.module.css";
import styles from "./case-study.module.css";

type Params = PageProps<"/work/[slug]">["params"];
type CaseStudy = typeof import("*.mdx") & {
  frontmatter: { title: string; tagline: string; summary: string };
  cover?: FigureProps;
};

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function projectFor(params: Params) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  return project;
}

async function loadCaseStudy(slug: string): Promise<CaseStudy> {
  return import(`@/content/case-studies/${slug}.mdx`);
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">) {
  const project = await projectFor(params);
  return pageMetadata(`/work/${project.slug}`);
}

export default function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense fallback={<div className={workStyles.shell} aria-busy="true" />}>
      <ProjectDetails params={params} />
    </Suspense>
  );
}

async function ProjectDetails({ params }: { params: Params }) {
  const project = await projectFor(params);
  const { default: Content, frontmatter, cover } = await loadCaseStudy(project.slug);
  const index = projects.indexOf(project);
  const frame = `${String(index + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`;
  const neighbours = [
    { project: projects[index - 1], label: caseStudyCopy.previous },
    { project: projects[index + 1], label: caseStudyCopy.next },
  ];
  const articleId = `case-${project.slug}`;
  const metadata = [
    [workCopy.fields.stack, project.stack.join(" / ")],
    [workCopy.fields.role, project.role],
    [caseStudyCopy.scope, project.scope ?? caseStudyCopy.unknownScope],
    [workCopy.fields.year, project.year],
  ];

  return (
    <div className={`${workStyles.shell} ${styles.caseStudy}`}>
      <ReadingProgress articleId={articleId} />
      <Link className={styles.back} href="/work">{caseStudyCopy.back}</Link>

      <article id={articleId} className={styles.article}>
        <div className={styles.intro}>
          <p className={styles.kicker}>{project.category} · {frame}</p>
          <h1>{frontmatter.title}</h1>
          <p className={styles.tagline}>{frontmatter.tagline}</p>
          {project.builtSolo && <span className={styles.pill}>{caseStudyCopy.solo}</span>}
          <dl className={styles.exif}>
            {metadata.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <ul className={styles.actions}>
            {project.demo && (
              <li><a className={`${styles.button} ${styles.primary}`} href={project.demo}>{workCopy.demo}</a></li>
            )}
            {project.repos.map(({ label, url }) => (
              <li key={url}><a className={styles.button} href={url}>{label}</a></li>
            ))}
          </ul>
          <ShareTrigger label={shareCopy.projectAction} className={styles.button} />
        </div>

        {cover ? (
          <Figure {...cover} sizes="(max-width: 1199px) 91vw, 1072px" />
        ) : (
          <figure className={styles.figure}>
            <div className={`${styles.media} ${styles.placeholder}`} aria-hidden="true" />
            <figcaption>{caseStudyCopy.cover}</figcaption>
          </figure>
        )}

        <div className={styles.prose}>
          {frontmatter.summary !== "[ADD]" && <p className={styles.summary}>{frontmatter.summary}</p>}
          <Content />
        </div>
      </article>

      <nav className={styles.neighbours} aria-label={caseStudyCopy.navigation}>
        {neighbours.map(({ project: neighbour, label }) => neighbour && (
          <Link key={neighbour.slug} href={`/work/${neighbour.slug}`} className={styles.neighbour}>
            <span>{label}</span>
            <strong>{neighbour.title}</strong>
          </Link>
        ))}
      </nav>
    </div>
  );
}
