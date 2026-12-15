"use client";

import Link from "next/link";
import { animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { hero, name } from "@/content/site";

function Opening() {
  const [take, setTake] = useState(0);
  return (
    <>
      {take >= 0 && (
        <button key={take} type="button" className="opening" aria-label="Skip introduction"
          onClick={() => setTake(-1)}>
          <svg viewBox="-160 -160 320 320" aria-hidden="true">
            <circle r="149" fill="none" stroke="currentColor" strokeOpacity=".22" />
            {Array.from({ length: 120 }, (_, i) => (
              <path key={i} transform={`rotate(${i * 3})`} d={`M0 -144v${i % 10 ? 4 : 14}`}
                stroke="currentColor" strokeOpacity={i % 10 ? .42 : 1} />
            ))}
            <path d="M-4 -125H4L0 -119Z" fill="currentColor" />
          </svg>
          <span className="opening-name">{name}</span>
          <span className="opening-caption font-mono">Code &amp; Light</span>
          <span className="opening-skip font-mono">Skip ↗</span>
        </button>
      )}
      <button type="button" className="replay font-mono" onClick={() => setTake(value => value + 1)}>↻ Replay intro</button>
    </>
  );
}

function Reticle() {
  return (
    <span className="hero-reticle-anchor" aria-hidden="true">
      <span className="hero-reticle" data-reticle>
        <span className="hero-reticle-label font-mono">
          <span data-locked>{hero.locked}</span>
          <span data-tracking>{hero.tracking}</span>
        </span>
        <span className="hero-reticle-dot" />
      </span>
    </span>
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const reticle = section?.querySelector<HTMLElement>("[data-reticle]");
    const anchor = reticle?.parentElement;
    if (!section || !heading || !reticle || !anchor) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const limited = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
    let frame = 0;
    let idle = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let touchStart: PointerEvent | undefined;
    let touch: { stop: () => void } | undefined;
    let focus: Animation | undefined;

    function reset() {
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      touch?.stop();
      focus?.cancel();
      touchStart = undefined;
      frame = 0;
      x = y = targetX = targetY = 0;
      reticle!.style.transform = "";
      delete reticle!.dataset.moving;
    }

    function render() {
      reticle!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    function location(clientX: number, clientY: number) {
      const origin = anchor!.getBoundingClientRect();
      const bounds = section!.getBoundingClientRect();
      return {
        x: Math.max(bounds.left + 48, Math.min(bounds.right - 48, clientX)) - origin.left - origin.width / 2,
        y: Math.max(bounds.top + 52, Math.min(bounds.bottom - 36, clientY)) - origin.top - origin.height / 2,
      };
    }

    function follow() {
      const easing = reticle!.hasAttribute("data-moving") ? 0.12 : 0.24;
      x += (targetX - x) * easing;
      y += (targetY - y) * easing;
      const settled = Math.hypot(targetX - x, targetY - y) < 0.35;
      if (settled) {
        x = targetX;
        y = targetY;
      }
      render();
      frame = settled ? 0 : requestAnimationFrame(follow);
    }

    function lock() {
      delete reticle!.dataset.moving;
      targetX = targetY = 0;
      if (!frame) frame = requestAnimationFrame(follow);
    }

    function track(event: PointerEvent) {
      if (motion.matches || limited || !fine.matches || event.pointerType !== "mouse") return;
      const target = location(event.clientX, event.clientY);
      targetX = target.x;
      targetY = target.y;
      reticle!.dataset.moving = "";
      if (!frame) frame = requestAnimationFrame(follow);
      window.clearTimeout(idle);
      idle = window.setTimeout(lock, 700);
    }

    function interactive(event: PointerEvent) {
      return event.target instanceof Element &&
        event.target.closest("a, button, input, label, select, textarea, [role='button']");
    }

    function beginTouch(event: PointerEvent) {
      if (motion.matches || !coarse.matches || event.pointerType !== "touch" || interactive(event)) return;
      touchStart = event;
    }

    function tap(event: PointerEvent) {
      const start = touchStart;
      touchStart = undefined;
      if (!start || start.pointerId !== event.pointerId || interactive(event)) return;
      if (Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 12) return;

      const fromX = x;
      const fromY = y;
      const target = location(event.clientX, event.clientY);
      touch?.stop();
      navigator.vibrate?.(10);

      if (limited) {
        x = target.x;
        y = target.y;
        render();
        return;
      }

      touch = animate(0, 1, {
        type: "spring",
        duration: 0.45,
        bounce: 0.28,
        onUpdate(progress) {
          x = fromX + (target.x - fromX) * progress;
          y = fromY + (target.y - fromY) * progress;
          render();
        },
      });

      focus?.cancel();
      focus = heading!.animate(
        [{ filter: "blur(0)" }, { filter: "blur(4px)", offset: 0.28 }, { filter: "blur(0)" }],
        { duration: 500, easing: "ease-in-out" },
      );
    }

    if (!motion.matches && !limited) {
      focus = heading.animate(
        [{ filter: "blur(16px)", opacity: 0.3 }, { filter: "blur(0)", opacity: 1 }],
        { duration: 1600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }

    section.addEventListener("pointermove", track, { passive: true });
    section.addEventListener("pointerdown", beginTouch, { passive: true });
    section.addEventListener("pointerup", tap, { passive: true });
    window.addEventListener("resize", reset, { passive: true });
    motion.addEventListener("change", reset);
    fine.addEventListener("change", reset);
    coarse.addEventListener("change", reset);
    return () => {
      reset();
      section.removeEventListener("pointermove", track);
      section.removeEventListener("pointerdown", beginTouch);
      section.removeEventListener("pointerup", tap);
      window.removeEventListener("resize", reset);
      motion.removeEventListener("change", reset);
      fine.removeEventListener("change", reset);
      coarse.removeEventListener("change", reset);
    };
  }, []);

  return (
    <div className="home-stage">
    <Opening />
    <section ref={sectionRef} id="hero" className="hero" aria-labelledby="hero-title">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="font-mono text-xs tracking-wide text-muted">{hero.label}</p>
          <div className="hero-heading">
            <h1 ref={headingRef} id="hero-title">
              {hero.software}<br />
              {hero.photographyPrefix} <em>{hero.photographs}</em>
            </h1>
            <Reticle />
          </div>
          <p className="hero-lead text-muted">{hero.lead}</p>
          <div className="hero-actions">
            <Link className="hero-button hero-button-primary" href={hero.work.href}>{hero.work.label}</Link>
            <Link className="hero-button hero-button-secondary" href={hero.frames.href}>{hero.frames.label}</Link>
          </div>
        </div>
        <p className="hero-scroll font-mono text-xs text-muted">{hero.scroll}</p>
      </div>
    </section>
    </div>
  );
}
