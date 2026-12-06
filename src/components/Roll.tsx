"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Experience } from "@/content/experience";
import { aboutCopy } from "@/content/site";
import styles from "@/app/milestone.module.css";

export default function Roll({ experience }: { experience: Experience[] }) {
  const roll = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = roll.current;
    if (!list) return;

    const rows = Array.from(list.children) as HTMLElement[];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!motion.matches && !(navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)) {
          entry.target.setAttribute("data-reveal", "");
        }
        observer.unobserve(entry.target);
      }
    });

    let frame = 0;
    let active: HTMLElement | undefined;
    function update() {
      frame = 0;
      const center = window.innerHeight / 2;
      let nearest: HTMLElement | undefined;
      let distance = Infinity;
      for (const row of rows) {
        const { top, height } = row.getBoundingClientRect();
        const current = Math.abs(top + height / 2 - center);
        if (current >= distance) continue;
        nearest = row;
        distance = current;
      }
      if (active === nearest) return;
      active?.removeAttribute("data-active");
      nearest?.setAttribute("data-active", "");
      active = nearest;
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(schedule);
    for (const row of rows) {
      observer.observe(row);
      resize.observe(row);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ol ref={roll} className={styles.roll}>
      {experience.map((role, index) => <Exposure key={role.company} role={role} index={index} />)}
    </ol>
  );
}

function Exposure({ role, index }: { role: Experience; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const points = role.points.filter((point) => point !== "[ADD]");

  return (
    <li className={styles.exposure}>
      <span className={styles.frame} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <div className={styles.exposureBody}>
        <p className={styles.mono}>{role.start} – {role.end} · {role.location}</p>
        <h3>{role.company}</h3>
        <p>{role.role}</p>
        {points.length > 0 && (
          <>
            <button
              type="button"
              className={styles.details}
              aria-expanded={expanded}
              aria-controls={id}
              onClick={() => setExpanded(!expanded)}
            >
              {aboutCopy.details}
            </button>
            <ul id={id} className={styles.points} data-expanded={expanded}>
              {points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </>
        )}
      </div>
    </li>
  );
}
