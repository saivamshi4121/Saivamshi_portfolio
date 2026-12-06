import { Suspense } from "react";
import PhotographyGallery from "@/components/PhotographyGallery";
import { photographyCopy } from "@/content/photos";
import { links } from "@/content/site";
import { getGallerySnapshot } from "@/lib/cloudinary";
import { pageMetadata } from "@/lib/seo";
import styles from "./photography.module.css";


export const metadata = pageMetadata("/photography");

export default function Page() {
  return (
    <div className={styles.shell}>
      <div className={styles.heading}>
        <p className={styles.kicker}>{photographyCopy.label}</p>
        <h1>{photographyCopy.heading} <em>{photographyCopy.emphasis}</em></h1>
        <p>{photographyCopy.lead}</p>
        <a className={styles.instagram} href={links.instagram}>{photographyCopy.instagram}</a>
      </div>
      <Suspense fallback={<div aria-busy="true" />}>
        <GalleryContent />
      </Suspense>
    </div>
  );
}

async function GalleryContent() {
  const { photos, now } = await getGallerySnapshot();
  return photos === null
    ? <p className={styles.empty}>{photographyCopy.unavailable}</p>
    : <PhotographyGallery photos={photos} now={now} />;
}
