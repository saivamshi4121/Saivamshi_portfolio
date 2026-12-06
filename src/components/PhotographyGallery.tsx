"use client";

import Image from "next/image";
import { LayoutGroup, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { reticleLabel } from "@/content/polish";
import { photographyCopy as copy, type Photo } from "@/content/photos";
import { photoLoader } from "@/lib/photo-delivery";
import styles from "@/app/photography/photography.module.css";

const Lightbox = dynamic(() => import("./Lightbox"), { ssr: false });

type View = "roll" | "contact";
const seedKey = "code-and-light:roll";
const day = 86_400_000;

function nextSeed(seed: number) {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0;
}

function sample(photos: Photo[], seed: number | null) {
  if (seed === null) return photos.slice(0, 12);

  const pool = [...photos];
  for (let index = pool.length - 1; index > 0; index -= 1) {
    seed = nextSeed(seed);
    const pick = Math.floor((seed / 0x100000000) * (index + 1));
    [pool[index], pool[pick]] = [pool[pick], pool[index]];
  }
  return pool.slice(0, 12);
}

function saveSeed(seed: number) {
  try {
    sessionStorage.setItem(seedKey, String(seed));
  } catch {
    // The current view still works when storage is blocked.
  }
}

function FrameCircle() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className={styles.circle}>
      <path d="M66 9C54 3 34 4 21 14 5 26 3 55 9 72c7 18 25 22 43 22 20 0 37-11 41-29 5-21-1-40-17-50C65 8 47 6 36 9" />
    </svg>
  );
}

export default function PhotographyGallery({ photos, now }: { photos: Photo[]; now: number }) {
  const [view, setView] = useState<View>("roll");
  const [collection, setCollection] = useState<string | null>(null);
  const [seed, setSeed] = useState<number | null>(null);
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [deepLinked, setDeepLinked] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const developed = useRef(new Set<string>());

  const collections = useMemo(() => [...new Set(photos.map((photo) => photo.collection))], [photos]);
  const newest = useMemo(() => new Set(photos.slice(0, 3).map((photo) => photo.id)), [photos]);
  const today = view === "roll" && collection === null;
  const visible = useMemo(() => {
    if (today) return sample(photos, seed);
    return collection === null ? photos : photos.filter((photo) => photo.collection === collection);
  }, [collection, photos, seed, today]);
  const viewerPhotos = deepLinked ? photos : visible;
  const activeIndex = viewerPhotos.findIndex((photo) => photo.id === activeId);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("photo");
    if (!id || !photos.some((photo) => photo.id === id)) return;
    const frame = requestAnimationFrame(() => {
      setDeepLinked(true);
      setActiveId(id);
    });
    return () => cancelAnimationFrame(frame);
  }, [photos]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lowPower = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;

    function update() {
      setMotionEnabled(!preference.matches && !lowPower);
    }

    update();
    preference.addEventListener("change", update);
    const frame = requestAnimationFrame(() => {
      let stored: string | null = null;
      try {
        stored = sessionStorage.getItem(seedKey);
      } catch {
        // A seed can still be used in memory.
      }
      const value = stored !== null && /^\d+$/.test(stored)
        ? Number(stored) >>> 0
        : crypto.getRandomValues(new Uint32Array(1))[0];
      saveSeed(value);
      setSeed(value);
    });

    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!motionEnabled) return;

    const tiles = grid.current?.querySelectorAll<HTMLElement>("[data-photo-id]");
    const seen = developed.current;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        const tile = entry.target as HTMLElement;
        const id = tile.dataset.photoId;
        if (id && !seen.has(id)) {
          seen.add(id);
          tile.dataset.developed = "";
        }
        observer.unobserve(tile);
      }
    }, { threshold: 0.12 });

    tiles?.forEach((tile) => {
      if (tile.dataset.photoId && !seen.has(tile.dataset.photoId)) observer.observe(tile);
    });
    return () => observer.disconnect();
  }, [visible, view, motionEnabled]);

  function closeLightbox() {
    setActiveId(null);
    setDeepLinked(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }

  function shuffle() {
    const next = nextSeed(seed ?? crypto.getRandomValues(new Uint32Array(1))[0]);
    saveSeed(next);
    setSeed(next);
  }

  if (!photos.length) return <p className={styles.empty}>{copy.empty}</p>;

  return (
    <LayoutGroup id="photography">
      <div className={styles.galleryControls}>
        <div role="group" aria-label={copy.collections} className={styles.chips}>
          <button type="button" aria-pressed={collection === null} onClick={() => setCollection(null)}>{copy.all}</button>
          {collections.map((item) => (
            <button key={item} type="button" aria-pressed={collection === item} onClick={() => setCollection(item)}>{item}</button>
          ))}
        </div>
        <div role="group" aria-label={copy.views} className={styles.views}>
          <button type="button" aria-pressed={view === "roll"} onClick={() => setView("roll")}>{copy.roll}</button>
          <button type="button" aria-pressed={view === "contact"} onClick={() => setView("contact")}>{copy.contactSheet}</button>
        </div>
      </div>

      {today && (
        <div className={styles.rollControls}>
          <h2>{copy.today}</h2>
          <button type="button" onClick={shuffle}>{copy.shuffle}</button>
        </div>
      )}

      <div ref={grid} className={view === "contact" ? styles.contact : styles.roll}>
        {visible.map((photo, index) => {
          const days = Math.floor((now - Date.parse(photo.createdAt)) / day);
          const fresh = days >= 0 && days < 7;
          const exposure = [photo.aperture, photo.shutter, photo.iso && `${copy.exif.iso} ${photo.iso}`].filter(Boolean).join(" · ");
          const contact = view === "contact";

          return (
            <motion.div
              key={photo.id}
              data-photo-id={photo.id}
              layout={motionEnabled ? "position" : false}
              transition={{ layout: { duration: 0.32, ease: "easeOut" } }}
              className={styles.tile}
            >
              <button
                type="button"
                className={styles.tileButton}
                aria-label={photo.title ?? photo.alt}
                onPointerMove={(event) => {
                  if (event.pointerType === "touch" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
                  const tile = event.currentTarget;
                  const { left, top } = tile.getBoundingClientRect();
                  tile.style.setProperty("--reticle-x", `${event.clientX - left}px`);
                  tile.style.setProperty("--reticle-y", `${event.clientY - top}px`);
                  tile.setAttribute("data-reticle", "");
                }}
                onPointerLeave={(event) => event.currentTarget.removeAttribute("data-reticle")}
                onPointerDown={(event) => {
                  if (event.pointerType === "touch") event.currentTarget.removeAttribute("data-reticle");
                }}
                onClick={(event) => {
                  trigger.current = event.currentTarget;
                  setActiveId(photo.id);
                }}
              >
                <motion.div
                  layoutId={motionEnabled ? `frame-${photo.id}` : undefined}
                  transition={{ layout: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } }}
                  className={styles.tileImage}
                  style={{ aspectRatio: contact ? "1" : `${photo.width} / ${photo.height}` }}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    loader={photoLoader}
                    sizes={contact ? "(max-width: 767px) 25vw, 150px" : "(max-width: 479px) 92vw, (max-width: 1024px) 46vw, 380px"}
                    placeholder={photo.blurDataURL ? "blur" : "empty"}
                    blurDataURL={photo.blurDataURL || undefined}
                    preload={!contact && index < 4}
                    loading={!contact && index < 4 ? undefined : "lazy"}
                  />
                  {contact && newest.has(photo.id) && <FrameCircle />}
                  {(contact || today) && <span className={styles.frameNumber}>{String(index + 1).padStart(2, "0")}</span>}
                  <span className={styles.scrim} aria-hidden="true">
                    <span>{photo.collection}</span>
                    {!contact && exposure && <span>{exposure}</span>}
                  </span>
                </motion.div>
                <span className={styles.cursorReticle} aria-hidden="true"><span>{reticleLabel}</span></span>
              </button>
              {fresh && <p className={styles.fresh}>{copy.developed(days)}</p>}
            </motion.div>
          );
        })}
      </div>

      {activeIndex >= 0 && (
        <Lightbox
          photos={viewerPhotos}
          index={activeIndex}
          onChange={(index) => setActiveId(viewerPhotos[index].id)}
          onClose={closeLightbox}
          motionEnabled={motionEnabled}
        />
      )}
    </LayoutGroup>
  );
}
