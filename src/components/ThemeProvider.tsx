"use client";

import { useServerInsertedHTML } from "next/navigation";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";

const storageKey = "theme";
const defaultTheme = "dark";
const initializeTheme = `(() => {
  let theme = ${JSON.stringify(defaultTheme)};
  try {
    if (localStorage.getItem(${JSON.stringify(storageKey)}) === "light") theme = "light";
  } catch {}
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();`;

const Shutter = createContext(() => {});

export function useShutter() {
  return useContext(Shutter);
}

function ThemeControls({ children }: { children: ReactNode }) {
  const { resolvedTheme, setTheme } = useTheme();
  const top = useRef<HTMLSpanElement>(null);
  const bottom = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (!resolvedTheme) return;
    const color = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }, [resolvedTheme]);

  async function toggle() {
    if (busy.current) return;

    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    if (window.matchMedia("(any-pointer: coarse)").matches) navigator.vibrate?.(10);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !top.current || !bottom.current) {
      setTheme(next);
      return;
    }

    busy.current = true;
    const settings = { duration: 125, easing: "ease-in-out", fill: "forwards" } as const;
    const shutters = [[top.current, "-100%"], [bottom.current, "100%"]] as const;
    const closing = shutters.map(([panel, from]) =>
      panel.animate([{ transform: `translateY(${from})` }, { transform: "translateY(0)" }], settings),
    );

    try {
      await Promise.all(closing.map((animation) => animation.finished));
      setTheme(next);
      const opening = shutters.map(([panel, to]) =>
        panel.animate([{ transform: "translateY(0)" }, { transform: `translateY(${to})` }], settings),
      );
      await Promise.allSettled(opening.map((animation) => animation.finished));
      opening.forEach((animation) => animation.cancel());
    } finally {
      closing.forEach((animation) => animation.cancel());
      busy.current = false;
    }
  }

  return (
    <Shutter.Provider value={toggle}>
      {children}
      <div className="theme-shutter" aria-hidden="true">
        <span ref={top} />
        <span ref={bottom} />
      </div>
    </Shutter.Provider>
  );
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script id="portfolio-theme-init" dangerouslySetInnerHTML={{ __html: initializeTheme }} />;
  });

  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme={defaultTheme}
      storageKey={storageKey}
      enableSystem={false}
      scriptProps={{ type: "application/json" }}
    >
      <ThemeControls>{children}</ThemeControls>
    </NextThemesProvider>
  );
}
