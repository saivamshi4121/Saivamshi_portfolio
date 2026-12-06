"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";

export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;

    function update() {
      lenis?.destroy();
      lenis = preference.matches
        ? undefined
        : new Lenis({
            autoRaf: true,
            lerp: 0,
            duration: 0.45,
            easing: (progress) => 1 - (1 - progress) ** 3,
            stopInertiaOnNavigate: true,
          });
    }

    update();
    preference.addEventListener("change", update);
    return () => {
      preference.removeEventListener("change", update);
      lenis?.destroy();
    };
  }, []);

  return children;
}
