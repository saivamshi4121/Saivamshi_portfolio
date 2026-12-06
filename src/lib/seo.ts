import type { Metadata } from "next";
import { projects } from "@/content/projects";
import { description, preview, sections } from "@/content/site";

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");

const pages = [
  { path: "/", frame: "home", title: preview.metadataTitle, description },
  ...Object.entries(sections).map(([frame, { href, title, description }]) => ({
    path: href, frame, title, description,
  })),
  ...projects.map(({ slug, title, tagline }) => ({
    path: `/work/${slug}`, frame: slug, title, description: tagline,
  })),
];

export const routes = pages;

export function pageMetadata(path: string): Metadata {
  const page = pages.find((item) => item.path === path);
  if (!page) return {};

  const { title, description, frame } = page;
  const image = { url: `/share/${frame}`, width: 1200, height: 630, alt: title };
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: preview.label, title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
