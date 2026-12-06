"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { chrome } from "@/content/site";
import { useShutter } from "./ThemeProvider";

const subscribe = () => () => {};

export default function ThemeToggle() {
  const { resolvedTheme } = useTheme();
  const toggle = useShutter();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const light = resolvedTheme === "light";

  return (
    <button
      type="button"
      className="theme-toggle inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-3 font-mono text-xs text-muted"
      aria-label={chrome.themeLabel}
      aria-pressed={mounted && light}
      onClick={toggle}
    >
      <span className="theme-code">{chrome.code}</span>
      <span aria-hidden="true">/</span>
      <span className="theme-frames">{chrome.frames}</span>
    </button>
  );
}
