"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { paletteCopy } from "@/content/polish";

const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });

export default function PaletteLauncher() {
  return <PaletteControls key={usePathname()} />;
}

function PaletteControls() {
  const [open, setOpen] = useState(false);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      const editing = event.composedPath().some((element) =>
        element instanceof HTMLElement &&
        (element.isContentEditable || element.matches("input, textarea, select, [role=textbox]")),
      );
      const modified = event.ctrlKey || event.metaKey;
      const command = modified && event.key.toLowerCase() === "k";
      const slash = !modified && event.key === "/" && !editing;
      if (event.defaultPrevented || event.altKey || event.isComposing || (!command && !slash)) return;
      if (document.querySelector("dialog[open]") && !open) return;

      event.preventDefault();
      if (event.repeat || open) return;
      previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpen(true);
    }

    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="palette-launcher"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(event) => {
          previousFocus.current = event.currentTarget;
          setOpen(true);
        }}
      >
        {paletteCopy.title}
      </button>
      {open && (
        <CommandPalette
          onClose={() => {
            setOpen(false);
            previousFocus.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
