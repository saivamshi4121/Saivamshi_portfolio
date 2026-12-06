import type { ImageLoaderProps } from "next/image";

export function transformPhoto(src: string, transformation: string) {
  return src.replace("/image/upload/", `/image/upload/${transformation}/`);
}

export function photoLoader({ src, width }: ImageLoaderProps) {
  return transformPhoto(src, `c_limit,w_${width},f_auto,q_auto,fl_strip_profile`);
}

export const lightboxSizes = "(max-width: 767px) calc(100vw - 24px), (max-width: 1250px) calc(100vw - 64px), 1200px";
