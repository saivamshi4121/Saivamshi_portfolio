"use client";

import { useEffect, useRef } from "react";
import styles from "@/app/work/[slug]/case-study.module.css";

export default function ReadingProgress({ articleId }: { articleId: string }) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const article = document.getElementById(articleId);
    if (!bar || !article) return;

    let frame = 0;

    function update() {
      frame = 0;
      const bounds = article!.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const distance = Math.max(1, bounds.height - window.innerHeight + header);
      const progress = Math.max(0, Math.min(1, (header - bounds.top) / distance));
      bar!.style.setProperty("--reading-progress", String(progress));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(article);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [articleId]);

  return <div ref={barRef} className={styles.readingProgress} aria-hidden="true" />;
}
