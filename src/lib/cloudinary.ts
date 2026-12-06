import "server-only";

import { v2 as cloudinary } from "cloudinary";
import { cacheLife } from "next/cache";
import { PNG } from "pngjs";
import { photoOverrides } from "@/content/photo-overrides";
import { photographyCopy, type Photo } from "@/content/photos";
import { transformPhoto } from "./photo-delivery";

type CloudPhoto = {
  asset_id?: string;
  public_id: string;
  asset_folder?: string;
  folder?: string;
  secure_url: string;
  width: number;
  height: number;
  created_at: string;
  image_metadata?: Record<string, unknown>;
};

const folder = "portfolio";
const neutral = "#77716a";

async function folderField(cloudName: string) {
  "use cache";
  cacheLife("days");

  const config = await cloudinary.api.config({ settings: true }).catch(() => null);
  if (config?.cloud_name && config.cloud_name !== cloudName) return undefined;
  if (config?.settings?.folder_mode === "fixed") return "folder";
  if (config?.settings?.folder_mode === "dynamic") return "asset_folder";
}

async function search(field: "folder" | "asset_folder") {
  const result = await cloudinary.search
    .expression(`resource_type:image AND type:upload AND (${field}=${folder} OR ${field}:${folder}/*)`)
    .sort_by("created_at", "desc")
    .max_results(100)
    .with_field("image_metadata")
    .execute();

  return result.resources as CloudPhoto[];
}

function collectionFor(asset: CloudPhoto) {
  const path = asset.asset_folder ?? asset.folder ?? asset.public_id.split("/").slice(0, -1).join("/");
  const name = path.split("/").filter(Boolean).slice(1).at(-1);
  return name
    ? name.replace(/-/g, " ").toLowerCase().replace(/(^|\s)\p{L}/gu, (letter) => letter.toUpperCase())
    : photographyCopy.defaultCollection;
}

function exif(metadata: Record<string, unknown> = {}): Partial<Photo> {
  function text(...keys: string[]) {
    for (const key of keys) {
      const value = metadata[key];
      if (typeof value === "string" && value.trim()) return value.trim();
      if (typeof value === "number" && Number.isFinite(value)) return String(value);
    }
  }

  const make = text("Make");
  const model = text("Model");
  const camera = make && model?.toLowerCase().startsWith(make.toLowerCase())
    ? model
    : [make, model].filter(Boolean).join(" ") || undefined;
  const aperture = text("FNumber", "F Number");
  const shutter = text("ExposureTime", "Exposure Time");
  const iso = Number(text("ISO", "ISOSpeedRatings", "PhotographicSensitivity"));

  return {
    camera,
    lens: text("LensModel", "Lens Model", "Lens", "LensID"),
    aperture: aperture && (/^f\//i.test(aperture) ? aperture : `f/${aperture}`),
    shutter: shutter && (/s$/i.test(shutter) ? shutter : `${shutter}s`),
    iso: Number.isFinite(iso) && iso > 0 ? iso : undefined,
  };
}

async function previews(src: string) {
  "use cache";
  cacheLife("weeks");

  const url = transformPhoto(src, "c_limit,w_16,h_16/e_blur:800/f_png,fl_strip_profile");
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Cloudinary preview unavailable");

  const bytes = Buffer.from(await response.arrayBuffer());
  const { data } = PNG.sync.read(bytes);
  const histogram = new Map<number, { count: number; channels: [number, number, number] }>();

  for (let offset = 0; offset < data.length; offset += 4) {
    if (data[offset + 3] < 128) continue;
    const [r, g, b] = [data[offset], data[offset + 1], data[offset + 2]];
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const bin = histogram.get(key) ?? { count: 0, channels: [0, 0, 0] };
    bin.count += 1;
    bin.channels[0] += r;
    bin.channels[1] += g;
    bin.channels[2] += b;
    histogram.set(key, bin);
  }

  const dominantBin = [...histogram.values()].sort((a, b) => b.count - a.count)[0];
  const dominant = dominantBin
    ? `#${dominantBin.channels.map((channel) => Math.round(channel / dominantBin.count).toString(16).padStart(2, "0")).join("")}`
    : neutral;

  return { blurDataURL: `data:image/png;base64,${bytes.toString("base64")}`, dominant };
}

function searchStatus(error: unknown) {
  if (!error || typeof error !== "object") return undefined;
  const response = error as { http_code?: unknown; error?: { http_code?: unknown } };
  const status = response.error?.http_code ?? response.http_code;
  return typeof status === "number" ? status : undefined;
}

async function searchPortfolio(cloudName: string) {
  const field = await folderField(cloudName);
  if (field) return search(field);

  let dynamic: CloudPhoto[] | undefined;
  try {
    dynamic = await search("asset_folder");
  } catch (error) {
    if (searchStatus(error) !== 400) throw error;
  }

  if (dynamic?.length) return dynamic;
  try {
    return await search("folder");
  } catch (error) {
    if (dynamic && searchStatus(error) === 400) return dynamic;
    throw error;
  }
}

export async function getPhotos(): Promise<Photo[] | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !key || !secret) return [];

  cloudinary.config({ cloud_name: cloudName, api_key: key, api_secret: secret, secure: true, hide_sensitive: true });

  let assets: CloudPhoto[];
  try {
    assets = await searchPortfolio(cloudName);
  } catch (error) {
    const status = searchStatus(error);
    console.warn(status ? `[photography] Cloudinary search failed (HTTP ${status}).` : "[photography] Cloudinary search failed.");
    return null;
  }

  const valid = assets.filter((asset) => {
    if (!asset.width || !asset.height) return false;
    return asset.secure_url?.startsWith(`https://res.cloudinary.com/${cloudName}/image/upload/`);
  });

  const photos: Photo[] = [];
  for (let start = 0; start < valid.length; start += 12) {
    const batch = await Promise.all(valid.slice(start, start + 12).map(async (asset): Promise<Photo> => {
      const id = asset.asset_id ?? asset.public_id;
      const src = asset.secure_url;
      const collection = collectionFor(asset);
      const override = photoOverrides[id];
      const preview = await previews(src).catch(() => ({ blurDataURL: "", dominant: neutral }));

      return {
        id, src, collection,
        alt: override?.alt ?? photographyCopy.defaultAlt(collection),
        title: override?.title,
        caption: override?.caption,
        width: asset.width,
        height: asset.height,
        createdAt: asset.created_at,
        ...preview,
        ...exif(asset.image_metadata),
      };
    }));
    photos.push(...batch);
  }
  return photos;
}

export async function getGallerySnapshot() {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });

  const photos = await getPhotos();
  return { photos, now: Date.now() };
}
