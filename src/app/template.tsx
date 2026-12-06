"use client";

import { animate } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

let previousPath: string | undefined;

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const current = previousPath;
    previousPath = pathname;
    const element = frame.current;
    if (!element || !current || current === pathname ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)) return;

    const animation = animate(
      element,
      { opacity: [0.84, 1], top: ["5px", "0px"] },
      { duration: 0.24, ease: "easeOut" },
    );
    return () => {
      animation.stop();
      element.style.removeProperty("opacity");
      element.style.removeProperty("top");
    };
  }, [pathname]);

  return <div ref={frame} className="relative">{children}</div>;
}
