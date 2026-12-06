import Image, { type ImageProps } from "next/image";
import type { ReactNode } from "react";
import { caseStudyCopy } from "@/content/case-study-copy";
import styles from "@/app/work/[slug]/case-study.module.css";

export type FigureProps = {
  src: ImageProps["src"];
  alt: string;
  caption: string;
  blurDataURL?: string;
  sizes?: string;
};

const blankBlur = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

export function Figure({ src, alt, caption, blurDataURL, sizes }: FigureProps) {
  return (
    <figure className={styles.figure}>
      <div className={styles.media}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes ?? "(max-width: 767px) 92vw, 720px"}
          loading="lazy"
          placeholder="blur"
          blurDataURL={blurDataURL ?? (typeof src === "object" ? undefined : blankBlur)}
        />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function Callout({ children }: { children: ReactNode }) {
  return <aside className={styles.callout}>{children}</aside>;
}

export function Decision({ children }: { children: ReactNode }) {
  return (
    <aside className={styles.decision}>
      <h3>{caseStudyCopy.decision}</h3>
      {children}
    </aside>
  );
}
