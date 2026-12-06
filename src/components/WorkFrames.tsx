"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import FrameRow from "./FrameRow";
import { projects, workCopy, type Project } from "@/content/projects";
import styles from "@/app/work/work.module.css";

const categories = [...new Set(projects.map((project) => project.category))];
const formatFrame = (index: number) => String(index).padStart(2, "0");

export default function WorkFrames() {
  const [category, setCategory] = useState<Project["category"] | null>(null);
  const [current, setCurrent] = useState<string>();
  const [animateLayout, setAnimateLayout] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const seen = useRef(new Set<string>());
  const visible = category === null ? projects : projects.filter((project) => project.category === category);
  const active = visible.findIndex((project) => project.slug === current);
  const position = visible.length ? Math.max(0, active) + 1 : 0;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lowPower = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;

    function update() {
      setAnimateLayout(!preference.matches && !lowPower);
    }

    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const container = list.current;
    if (!container) return;
    const rows = Array.from(container.querySelectorAll<HTMLElement>("[data-frame]"));
    const frameList = container;
    const visited = seen.current;
    let frame = 0;

    function updateCurrent() {
      frame = 0;
      const centre = window.innerHeight / 2;
      const listTop = frameList.getBoundingClientRect().top;
      let nearest: string | undefined;
      let distance = Infinity;

      for (const row of rows) {
        const middle = listTop + row.offsetTop + row.offsetHeight / 2;
        const offset = Math.abs(middle - centre);
        if (offset < distance) {
          distance = offset;
          nearest = row.dataset.frame;
        }
      }

      setCurrent(nearest);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(updateCurrent);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !animateLayout) continue;
        const row = entry.target as HTMLElement;
        const slug = row.dataset.frame;
        if (slug && !visited.has(slug)) {
          visited.add(slug);
          row.dataset.entering = "";
        }
      }
      schedule();
    });

    rows.forEach((row) => observer.observe(row));
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [category, animateLayout]);

  return (
    <>
      <div className={styles.controls}>
        <div className={styles.filters} role="group" aria-label={workCopy.filters}>
          <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)}>
            {workCopy.all}
          </button>
          {categories.map((item) => (
            <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>
              {item}
            </button>
          ))}
        </div>
        <p className={styles.counter}>{formatFrame(position)} / {formatFrame(visible.length)}</p>
      </div>

      <ul ref={list} className={styles.list}>
        {visible.map((project, index) => (
          <motion.li
            className={styles.item}
            key={project.slug}
            data-frame={project.slug}
            layout={animateLayout ? "position" : false}
            transition={{ layout: { duration: 0.32, ease: "easeOut" } }}
          >
            <FrameRow project={project} number={formatFrame(index + 1)} />
          </motion.li>
        ))}
      </ul>
    </>
  );
}
