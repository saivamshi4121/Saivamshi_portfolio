import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import portrait from "../../../public/portrait.webp";
import Roll from "@/components/Roll";
import { certifications } from "@/content/certifications";
import { experience } from "@/content/experience";
import { about, aboutCopy, headline, sections } from "@/content/site";
import { getGallerySnapshot } from "@/lib/cloudinary";
import { pageMetadata } from "@/lib/seo";
import styles from "../milestone.module.css";


export const metadata = pageMetadata("/about");

export default function Page() {
  return (
    <div className={styles.shell}>
      <header className={styles.heading}>
        <p className={styles.mono}>{aboutCopy.label}</p>
        <h1>{aboutCopy.heading} <em>{aboutCopy.emphasis}</em></h1>
      </header>
      <div className={styles.aboutIntro}>
        <figure className={styles.portrait}>
          <Image
            src={portrait}
            alt={aboutCopy.portraitAlt}
            fill
            placeholder="blur"
            sizes="(max-width: 767px) min(90vw, 352px), 352px"
          />
        </figure>
        <div className={styles.bio}>
          <p className={styles.mono}>{headline}</p>
          {about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
      <section className={styles.section} aria-labelledby="roll-heading">
        <h2 id="roll-heading" className={styles.mono}>{aboutCopy.roll}</h2>
        <Roll experience={experience} />
      </section>
      <section className={styles.section} aria-labelledby="certifications-heading">
        <h2 id="certifications-heading" className={styles.mono}>{aboutCopy.certifications}</h2>
        <ul className={styles.certifications}>
          {certifications.map(({ title, issuer, year }) => (
            <li key={title}>
              {title}
              {(issuer || year) && <span className={styles.mono}>{[issuer, year].filter(Boolean).join(" · ")}</span>}
            </li>
          ))}
        </ul>
      </section>
      <Suspense fallback={null}>
        <PhotographyTeaser />
      </Suspense>
      <div className={styles.cta}>
        <Link className={styles.link} href={sections.contact.href}>{aboutCopy.contact}</Link>
      </div>
    </div>
  );
}

async function PhotographyTeaser() {
  const { photos } = await getGallerySnapshot();
  const newest = photos?.slice(0, 3);
  if (!newest?.length) return null;

  return (
    <section className={styles.section} aria-labelledby="teaser-heading">
      <h2 id="teaser-heading" className={styles.mono}>{aboutCopy.photography}</h2>
      <ul className={styles.photos}>
        {newest.map(({ id, src, alt, blurDataURL }) => (
          <li key={id}>
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 479px) 92vw, (max-width: 1199px) 30vw, 360px"
              placeholder={blurDataURL ? "blur" : "empty"}
              blurDataURL={blurDataURL || undefined}
              loading="lazy"
            />
          </li>
        ))}
      </ul>
      <Link className={styles.link} href={sections.photography.href}>{aboutCopy.frames}</Link>
    </section>
  );
}
