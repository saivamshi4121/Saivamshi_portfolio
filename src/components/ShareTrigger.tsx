"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { SharePhoto } from "./ShareSheet";
import { shareCopy as copy } from "@/content/share";

export const ShareSheet = dynamic(() => import("./ShareSheet"), { ssr: false });

export default function ShareTrigger({ label = copy.share, className, icon = false, photo }: {
  label?: string;
  className?: string;
  icon?: boolean;
  photo?: SharePhoto;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={className}
        aria-label={icon ? label : undefined}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {icon && (
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2" />
          </svg>
        )}
        <span className={icon ? "hidden md:inline" : undefined}>{label}</span>
      </button>
      {open && (
        <ShareSheet photo={photo} trigger={trigger} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
