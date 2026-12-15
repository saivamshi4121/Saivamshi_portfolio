"use client";

import { useEffect, useRef } from "react";
import { sections } from "@/content/site";
import styles from "./CameraTransition.module.css";

export default function CameraTransition() {
  const dialog = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const overlay = dialog.current!;
    const video = film.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;

    function finish() {
      clearTimeout(timer);
      overlay.classList.remove(styles.running);
      overlay.classList.remove(styles.zoom);
      overlay.close();
      if (!video.hasAttribute("src")) return;
      video.pause();
      video.removeAttribute("src");
      video.load();
    }

    // Leave navigation to Next so the gallery can render behind the film.
    function enter(event: MouseEvent) {
      if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
          reduced.matches || overlay.open || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.origin !== location.origin || link.target === "_blank" ||
          link.pathname !== sections.photography.href || location.pathname === link.pathname) return;

      overlay.showModal();
      video.src = "/canon-turn.mp4";
      timer = window.setTimeout(finish, 900);
      video.play().catch(finish);
    }

    function playing() {
      overlay.classList.add(styles.running);
      clearTimeout(timer);
      timer = window.setTimeout(finish, 3000);
    }

    function reveal() {
      // The rear display spans 34% of the frame width and 41% of its height.
      const scale = Math.max(innerWidth / (video.offsetWidth * .33),
        innerHeight / (video.offsetHeight * .39));
      const fill = scale * 1.08;
      overlay.style.setProperty("--fill", String(fill));
      overlay.style.setProperty("--mid", String(Math.sqrt(fill)));
      overlay.classList.add(styles.zoom);
    }

    document.addEventListener("click", enter, true);
    window.addEventListener("popstate", finish);
    video.addEventListener("playing", playing);
    video.addEventListener("ended", reveal);
    video.addEventListener("error", finish);
    overlay.addEventListener("close", finish);
    return () => {
      document.removeEventListener("click", enter, true);
      window.removeEventListener("popstate", finish);
      video.removeEventListener("playing", playing);
      video.removeEventListener("ended", reveal);
      video.removeEventListener("error", finish);
      overlay.removeEventListener("close", finish);
      finish();
    };
  }, []);

  return (
    <dialog ref={dialog} className={styles.stage} aria-label="My Canon EOS Rebel T7">
      <div className={styles.camera} onAnimationEnd={event => {
        if (event.animationName === styles.push) dialog.current?.close();
      }}>
        <video ref={film} muted playsInline aria-hidden="true" />
      </div>
      <button type="button" aria-label="Skip camera transition" onClick={() => dialog.current?.close()} />
    </dialog>
  );
}
