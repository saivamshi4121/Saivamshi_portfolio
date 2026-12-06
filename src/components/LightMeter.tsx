"use client";

import { useEffect, useRef } from "react";
import { hero } from "@/content/site";

export default function LightMeter() {
  const meterRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const meter = meterRef.current;
    const label = labelRef.current;
    const footer = document.querySelector("footer");
    if (!meter || !label) return;
    const track = meter;
    const sectionLabel = label;
    let frame = 0;

    function update() {
      frame = 0;
      const root = document.documentElement;
      const maximum = root.scrollHeight - root.clientHeight;
      const progress = maximum > 0 ? Math.min(1, Math.max(0, window.scrollY / maximum)) : 0;
      track.style.setProperty("--meter-progress", String(progress));

      const footerTop = footer?.getBoundingClientRect().top ?? Infinity;
      const current = footerTop < root.clientHeight * 0.8 ? hero.meter.footer : hero.meter.home;
      if (sectionLabel.textContent !== current) sectionLabel.textContent = current;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={meterRef} className="light-meter" aria-hidden="true">
      <span ref={labelRef} className="light-meter-label font-mono">{hero.meter.home}</span>
      <span className="light-meter-track"><span className="light-meter-fill" /></span>
    </div>
  );
}
