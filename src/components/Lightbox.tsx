"use client";

import Image, { getImageProps } from "next/image";
import { motion } from "framer-motion";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { photographyCopy as copy, type Photo } from "@/content/photos";
import { shareCopy } from "@/content/share";
import ShareTrigger from "./ShareTrigger";
import { lightboxSizes, photoLoader } from "@/lib/photo-delivery";
import styles from "@/app/photography/photography.module.css";

type Point = { x: number; y: number };
type Viewport = Point & { scale: number };
type Gesture = {
  origin: Point;
  viewport: Viewport;
  began: number;
  distance?: number;
  multi: boolean;
};

const resetView: Viewport = { x: 0, y: 0, scale: 1 };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function Lightbox({
  photos, index, onChange, onClose, motionEnabled,
}: {
  photos: Photo[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
  motionEnabled: boolean;
}) {
  const photo = photos[index];
  const [sharedId, setSharedId] = useState(photo.id);
  const [viewport, setViewport] = useState(resetView);
  const current = useRef(resetView);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const lastTap = useRef<(Point & { time: number }) | null>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    closeRef.current?.focus();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    if (photos.length < 2) return;

    const neighbours = new Set([
      photos[(index - 1 + photos.length) % photos.length],
      photos[(index + 1) % photos.length],
    ]);
    for (const neighbour of neighbours) {
      const { props } = getImageProps({
        src: neighbour.src,
        alt: "",
        width: neighbour.width,
        height: neighbour.height,
        loader: photoLoader,
        sizes: lightboxSizes,
      });
      const img = new window.Image();
      if (props.sizes) img.sizes = props.sizes;
      if (props.srcSet) img.srcset = props.srcSet;
      img.src = props.src;
    }
  }, [index, photos]);

  function updateView(next: Viewport) {
    const bounds = stage.current?.getBoundingClientRect();
    if (!bounds || next.scale <= 1) {
      current.current = resetView;
      setViewport(resetView);
      return;
    }

    const fit = Math.min(bounds.width / photo.width, bounds.height / photo.height);
    const maxX = Math.max(0, (photo.width * fit * next.scale - bounds.width) / 2);
    const maxY = Math.max(0, (photo.height * fit * next.scale - bounds.height) / 2);
    const nextView = { scale: next.scale, x: clamp(next.x, -maxX, maxX), y: clamp(next.y, -maxY, maxY) };
    current.current = nextView;
    setViewport(nextView);
  }

  function zoomAt(scale: number, from: Point, to: Point, base: Viewport) {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return;

    const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const ratio = scale / base.scale;
    updateView({
      scale,
      x: to.x - center.x - (from.x - center.x - base.x) * ratio,
      y: to.y - center.y - (from.y - center.y - base.y) * ratio,
    });
  }

  function toggleZoom(point?: Point) {
    if (current.current.scale > 1) {
      updateView(resetView);
    } else if (point) {
      zoomAt(3, point, point, current.current);
    } else {
      updateView({ ...resetView, scale: 3 });
    }
  }

  function change(delta: number) {
    if (photos.length < 2) return;

    updateView(resetView);
    setSharedId("");
    lastTap.current = null;
    onChange((index + delta + photos.length) % photos.length);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      change(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (event.key !== "Tab") return;

    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function startPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && (event.button !== 0 || current.current.scale <= 1)) return;
    if (pointers.current.size >= 2) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    const point = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, point);
    const [first, second] = [...pointers.current.values()];
    gesture.current = {
      origin: second ? midpoint(first, second) : first,
      viewport: current.current,
      began: performance.now(),
      distance: second ? Math.max(1, distance(first, second)) : undefined,
      multi: Boolean(second),
    };
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || !pointers.current.has(event.pointerId)) return;

    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const [first, second] = [...pointers.current.values()];
    if (second && start.distance) {
      const nextScale = clamp(start.viewport.scale * distance(first, second) / start.distance, 1, 3);
      zoomAt(nextScale, start.origin, midpoint(first, second), start.viewport);
    } else if (start.viewport.scale > 1) {
      updateView({
        scale: start.viewport.scale,
        x: start.viewport.x + first.x - start.origin.x,
        y: start.viewport.y + first.y - start.origin.y,
      });
    }
  }

  function endPointer(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!pointers.current.delete(event.pointerId) || !start) return;

    const [remaining] = [...pointers.current.values()];
    if (remaining) {
      gesture.current = { origin: remaining, viewport: current.current, began: performance.now(), multi: true };
      return;
    }

    gesture.current = null;
    if (start.multi || event.type !== "pointerup" || event.pointerType === "mouse") return;
    const point = { x: event.clientX, y: event.clientY };
    const dx = point.x - start.origin.x;
    const dy = point.y - start.origin.y;
    const time = performance.now();

    if (Math.hypot(dx, dy) < 14 && time - start.began < 250) {
      const previous = lastTap.current;
      if (previous && time - previous.time < 320 && distance(point, previous) < 34) {
        toggleZoom(point);
        lastTap.current = null;
      } else {
        lastTap.current = { ...point, time };
      }
      return;
    }

    lastTap.current = null;
    if (start.viewport.scale > 1 || current.current.scale > 1) return;
    if (dy > 65 && dy > Math.abs(dx) * 1.25) onClose();
    else if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) change(dx < 0 ? 1 : -1);
  }

  const exif = (Object.keys(copy.exif) as Array<keyof typeof copy.exif>)
    .filter((key) => photo[key])
    .map((key) => ({ label: copy.exif[key], value: photo[key] }));

  return (
    <motion.dialog
      layoutRoot
      ref={dialogRef}
      className={styles.lightbox}
      aria-label={copy.lightbox}
      aria-modal="true"
      data-lenis-prevent
      style={{ "--photo-tint": photo.dominant } as CSSProperties}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
    >
      <div className={styles.viewer}>
        <div className={styles.viewerControls}>
          <p role="status" aria-live="polite">{copy.photoCount(index + 1, photos.length)}</p>
          <div>
            <ShareTrigger label={shareCopy.photoAction} photo={photo} className={styles.sharePhoto} />
            <button type="button" aria-label={viewport.scale > 1 ? copy.zoomOut : copy.zoomIn} onClick={() => toggleZoom()}>
              {viewport.scale > 1 ? "−" : "+"}
            </button>
            <button ref={closeRef} type="button" aria-label={copy.close} onClick={onClose}>×</button>
          </div>
        </div>
        <div
          ref={stage}
          className={styles.stage}
          onPointerDown={startPointer}
          onPointerMove={movePointer}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onLostPointerCapture={endPointer}
        >
          <motion.div
            layoutId={motionEnabled && sharedId === photo.id ? `frame-${photo.id}` : undefined}
            transition={{ layout: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } }}
            className={styles.stageFrame}
          >
            <div
              className={styles.zoomFrame}
              style={{ transform: `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.scale})` }}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                loader={photoLoader}
                sizes={lightboxSizes}
                loading="eager"
                placeholder={photo.blurDataURL ? "blur" : "empty"}
                blurDataURL={photo.blurDataURL || undefined}
                draggable={false}
              />
            </div>
          </motion.div>
        </div>

        <div className={styles.viewerDetails}>
          <button type="button" aria-label={copy.previous} disabled={photos.length < 2} onClick={() => change(-1)}>←</button>
          <div className={styles.detailsText}>
            {(photo.title || photo.caption) && <p>{[photo.title, photo.caption].filter(Boolean).join(" · ")}</p>}
            {exif.length > 0 && (
              <dl className={styles.viewerExif}>
                {exif.map(({ label, value }) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            )}
          </div>
          <button type="button" aria-label={copy.next} disabled={photos.length < 2} onClick={() => change(1)}>→</button>
        </div>
      </div>
    </motion.dialog>
  );
}
