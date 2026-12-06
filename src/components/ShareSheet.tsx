"use client";

import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { create, type QRCode } from "qrcode";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type RefObject } from "react";
import { shareCopy as copy } from "@/content/share";
import styles from "./ShareSheet.module.css";

export type SharePhoto = { id: string; collection: string };

const paper = "#F3EFE6";
const ink = "#17150F";
const amber = "#A8650A";
const quiet = 4;
const mobile = "(max-width: 767px)";

function cardLinks(pathname: string, photo?: SharePhoto) {
  let origin = window.location.origin;
  try {
    const configured = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "");
    if (configured.protocol === "https:" || configured.protocol === "http:") origin = configured.origin;
  } catch {
    // Use the current origin when the configured URL is unavailable.
  }
  const link = new URL(origin);
  link.pathname = pathname;
  if (photo) link.searchParams.set("photo", photo.id);
  const url = link.href;
  const shortUrl = link.host + (link.pathname === "/" ? "" : link.pathname) + link.search;
  link.searchParams.set("ref", "qr");
  return { url, shortUrl, qrUrl: link.href };
}

function qrRuns(modules: QRCode["modules"], draw: (x: number, y: number, width: number) => void) {
  for (let row = 0; row < modules.size; row++) {
    let column = 0;
    while (column < modules.size) {
      if (!modules.get(row, column)) {
        column++;
        continue;
      }
      const start = column++;
      while (column < modules.size && modules.get(row, column)) column++;
      draw(start + quiet, row + quiet, column - start);
    }
  }
}

function paintQr(ctx: CanvasRenderingContext2D, modules: QRCode["modules"], x: number, y: number, size: number) {
  ctx.fillStyle = paper;
  ctx.fillRect(x, y, size, size);
  const count = modules.size + quiet * 2;
  const scale = Math.floor(size / count);
  const inset = Math.floor((size - count * scale) / 2);
  ctx.fillStyle = ink;
  qrRuns(modules, (column, row, width) => {
    ctx.fillRect(x + inset + column * scale, y + inset + row * scale, width * scale, scale);
  });
}

function canvasPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error()), "image/png");
  });
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error();
  return { canvas, ctx };
}

async function makeCard(modules: QRCode["modules"], frame: string, shortUrl: string) {
  await document.fonts.ready;
  const { canvas, ctx } = makeCanvas(1080, 1350);
  const fonts = getComputedStyle(document.documentElement);
  const mono = fonts.getPropertyValue("--font-mono").trim() || "monospace";
  const display = fonts.getPropertyValue("--font-display").trim() || "serif";
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paintQr(ctx, modules, 140, 104, 800);
  ctx.strokeStyle = amber;
  ctx.lineWidth = 5;
  for (const [x, dx] of [[132, 1], [948, -1]]) {
    for (const [y, dy] of [[96, 1], [912, -1]]) {
      ctx.beginPath();
      ctx.moveTo(x + 44 * dx, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + 44 * dy);
      ctx.stroke();
    }
  }
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.font = `500 28px ${mono}`;
  ctx.fillText(frame, 540, 1000, 904);
  ctx.font = `300 44px ${display}`;
  ctx.fillText(copy.caption, 540, 1072, 904);
  ctx.font = `400 28px ${mono}`;
  ctx.fillText(shortUrl, 540, 1136, 904);
  return new File([await canvasPng(canvas)], copy.cardFilename, { type: "image/png" });
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export default function ShareSheet({ photo, trigger, onClose }: {
  photo?: SharePhoto;
  trigger: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const [home, setHome] = useState(pathname === "/");
  const isHome = home || pathname === "/";
  const { url, shortUrl, qrUrl } = cardLinks(isHome ? "/" : pathname, isHome ? undefined : photo);
  const frame = photo && !isHome ? `${copy.frame} · ${photo.collection}` : copy.frame;
  const qr = useMemo(() => {
    const { modules } = create(qrUrl, { errorCorrectionLevel: "M" });
    let path = "";
    qrRuns(modules, (x, y, width) => { path += `M${x} ${y}h${width}v1h-${width}z`; });
    return { modules, path, size: modules.size + quiet * 2 };
  }, [qrUrl]);
  const [status, setStatus] = useState("");
  const [shareable, setShareable] = useState<{ url: string; file: File } | null>(null);
  const imageFile = shareable?.url === url ? shareable.file : null;
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const feedback = useRef<number>(0);
  const drag = useRef<number | null>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const modal = dialog.current;
    const opener = trigger.current;
    if (!modal) return;
    modal.toggleAttribute("data-low-power", navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
    modal.showModal();
    close.current?.focus({ preventScroll: true });
    return () => {
      modal.close();
      opener?.focus({ preventScroll: true });
      window.clearTimeout(feedback.current);
    };
  }, [trigger]);

  useEffect(() => {
    if (!navigator.share || !navigator.canShare) return;
    const viewport = window.matchMedia(mobile);
    let current = true;
    function prepareImage() {
      if (!viewport.matches) {
        setShareable(null);
        return;
      }
      void makeCard(qr.modules, frame, shortUrl).then((file) => {
        if (current && viewport.matches && navigator.canShare({ files: [file] })) {
          setShareable({ url, file });
        }
      }).catch(() => {});
    }
    prepareImage();
    viewport.addEventListener("change", prepareImage);
    return () => {
      current = false;
      viewport.removeEventListener("change", prepareImage);
    };
  }, [qr, frame, shortUrl, url]);

  function dismiss() {
    dialog.current?.close();
    onClose();
  }

  function changeScope(next: boolean) {
    window.clearTimeout(feedback.current);
    setStatus("");
    setHome(next);
  }

  async function copyLink() {
    try {
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const field = document.createElement("textarea");
        const focused = document.activeElement;
        field.value = url;
        field.readOnly = true;
        field.style.cssText = "position:fixed;inset:0;opacity:0";
        dialog.current?.append(field);
        try {
          field.select();
          if (!document.execCommand("copy")) throw new Error();
        } finally {
          field.remove();
          if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
        }
      }
      setStatus(copy.copied);
      window.clearTimeout(feedback.current);
      feedback.current = window.setTimeout(() => setStatus(""), 2000);
      navigator.vibrate?.(10);
    } catch {
      setStatus(copy.copyFailed);
    }
  }

  async function nativeShare(data: ShareData) {
    try {
      await navigator.share(data);
    } catch (error) {
      if (!(error instanceof Error) || error.name !== "AbortError") setStatus(copy.shareFailed);
    }
  }

  async function downloadImage(card: boolean) {
    try {
      if (card) {
        download(imageFile ?? await makeCard(qr.modules, frame, shortUrl), copy.cardFilename);
      } else {
        const { canvas, ctx } = makeCanvas(1024, 1024);
        paintQr(ctx, qr.modules, 0, 0, 1024);
        download(await canvasPng(canvas), copy.qrFilename);
      }
    } catch {
      setStatus(copy.downloadFailed);
    }
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current === null) return;
    const distance = event.clientY - drag.current;
    drag.current = null;
    dialog.current?.style.removeProperty("--share-drag");
    if (event.type === "pointerup" && distance > 72) dismiss();
  }

  return createPortal(
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-modal="true"
      aria-labelledby={titleId}
      data-lenis-prevent
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Escape") {
          event.preventDefault();
          dismiss();
          return;
        }
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll("button:not(:disabled)");
        const first = controls[0] as HTMLButtonElement;
        const last = controls[controls.length - 1] as HTMLButtonElement;
        if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}
    >
      <div className={styles.content}>
        <div
          className={styles.handle}
          aria-hidden="true"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            drag.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (drag.current !== null) {
              dialog.current?.style.setProperty("--share-drag", `${Math.max(0, event.clientY - drag.current)}px`);
            }
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
        />
        <div className={styles.heading}>
          <h2 id={titleId}>{copy.title}</h2>
          <button ref={close} type="button" onClick={dismiss}>{copy.close}</button>
        </div>
        <div className={styles.scope} role="group" aria-label={copy.scope}>
          {pathname !== "/" && (
            <button type="button" aria-pressed={!isHome} onClick={() => changeScope(false)}>{copy.page}</button>
          )}
          <button type="button" aria-pressed={isHome} onClick={() => changeScope(true)}>{copy.home}</button>
        </div>
        <div className={styles.print}>
          <figure className={styles.card}>
            <div className={styles.viewfinder}>
              <svg role="img" aria-label={copy.qrLabel(qrUrl)} viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges">
                <rect width={qr.size} height={qr.size} fill={paper} />
                <path d={qr.path} fill={ink} />
              </svg>
            </div>
            <figcaption>
              <span className={styles.frame}>{frame}</span>
              <span className={styles.caption}>{copy.caption}</span>
              <span className={styles.shortUrl}>{shortUrl}</span>
            </figcaption>
          </figure>
        </div>
        <p className={styles.link}>{url}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => void copyLink()}>
            {status === copy.copied ? copy.copied : copy.copy}
          </button>
          {typeof navigator.share === "function" && (
            <button type="button" onClick={() => void nativeShare({ title: copy.shareTitle, text: copy.shareText, url })}>
              {copy.share}
            </button>
          )}
          <button type="button" onClick={() => void downloadImage(true)}>{copy.downloadCard}</button>
          {imageFile && (
            <button type="button" onClick={() => void nativeShare({ files: [imageFile] })}>{copy.shareImage}</button>
          )}
          <button type="button" onClick={() => void downloadImage(false)}>{copy.saveQr}</button>
        </div>
        <div aria-live="polite" className={!status || status === copy.copied ? "sr-only" : styles.status}>{status}</div>
      </div>
    </dialog>,
    document.body,
  );
}
