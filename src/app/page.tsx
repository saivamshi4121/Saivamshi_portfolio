import Hero from "@/components/Hero";
import LightMeter from "@/components/LightMeter";
import { headline, links, name } from "@/content/site";
import { pageMetadata, siteUrl } from "@/lib/seo";

export const metadata = pageMetadata("/");

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name,
  jobTitle: headline,
  url: new URL("/", siteUrl).href,
  sameAs: [links.github, links.linkedin, links.instagram].filter((link) => link && link !== "[ADD]"),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(person).replace(/</g, "\\u003c"),
      }} />
      <Hero />
      <LightMeter />
    </>
  );
}
