export type Photo = {
  id: string;
  src: string;
  alt: string;
  collection: string;
  width: number;
  height: number;
  createdAt: string;
  blurDataURL: string;
  dominant: string;
  title?: string;
  caption?: string;
  camera?: string;
  lens?: string;
  aperture?: string;
  shutter?: string;
  iso?: number;
};

export const photographyCopy = {
  label: "02 · Photography",
  heading: "Frames,",
  emphasis: "developed slowly.",
  lead: "Photographs from my archive, grouped into collections.",
  instagram: "Instagram",
  all: "All",
  collections: "Collections",
  views: "Gallery view",
  roll: "Roll",
  contactSheet: "Contact sheet",
  today: "Today’s roll",
  shuffle: "Shuffle today’s roll",
  empty: "Upload photos to Cloudinary > portfolio > <collection> and they appear here within a minute.",
  unavailable: "The photo gallery is temporarily unavailable. Please check back soon.",
  defaultCollection: "Portfolio",
  defaultAlt: (collection: string) => `Photograph, ${collection}`,
  developed: (days: number) => `Just developed · ${days} ${days === 1 ? "day" : "days"} ago`,
  lightbox: "Photo viewer",
  photoCount: (index: number, total: number) => `Photo ${index} of ${total}`,
  previous: "Previous photo",
  next: "Next photo",
  close: "Close photo viewer",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  exif: { camera: "Camera", lens: "Lens", aperture: "Aperture", shutter: "Shutter", iso: "ISO" },
};
