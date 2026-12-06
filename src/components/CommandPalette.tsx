"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { contactCopy } from "@/content/contact";
import { paletteCopy as copy } from "@/content/polish";
import { projects } from "@/content/projects";
import { chrome, links, sections } from "@/content/site";
import { shareCopy } from "@/content/share";
import { ShareSheet } from "./ShareTrigger";
import { useShutter } from "./ThemeProvider";

type Entry = {
  id: string;
  label: string;
  keywords?: string;
  href?: string;
  action?: "theme" | "email" | "share";
};

const socials = ["github", "linkedin", "instagram"] as const;
const groups: { label: string; entries: Entry[] }[] = [
  {
    label: copy.pages,
    entries: Object.values(sections).map(({ title, href }) => ({ id: href, label: title, href })),
  },
  {
    label: copy.projects,
    entries: projects.map(({ slug, title, category, stack }) => ({
      id: slug, label: title, href: `/work/${slug}`, keywords: [category, ...stack].join(" "),
    })),
  },
  {
    label: copy.actions,
    entries: [
      { id: "share", label: shareCopy.pageAction, action: "share" },
      { id: "theme", label: copy.toggle, action: "theme" },
      ...(links.email && links.email !== "[ADD]"
        ? [{ id: "email", label: contactCopy.copy, action: "email" as const }]
        : []),
      ...socials.filter((key) => links[key] && links[key] !== "[ADD]").map((key) => ({
        id: key, label: copy.open(chrome.social[key]), href: links[key],
      })),
    ],
  },
];

function matches(entry: Entry, query: string) {
  return query.trim().toLowerCase().split(/\s+/).every((word) => {
    const label = entry.label.toLowerCase();
    if (entry.keywords?.toLowerCase().includes(word)) return true;
    let offset = 0;
    for (const letter of word) {
      const index = label.indexOf(letter, offset);
      if (index < 0) return false;
      offset = index + 1;
    }
    return true;
  });
}

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const toggleTheme = useShutter();
  const results = groups.map((group) => ({
    ...group, entries: group.entries.filter((entry) => matches(entry, query)),
  }));
  const options = results.flatMap(({ entries }) => entries);
  const active = options[selected];

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    const viewport = window.visualViewport;
    function positionSheet() {
      if (!modal || !viewport) return;
      const keyboard = viewport.scale === 1
        ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
        : 0;
      modal.style.setProperty("--palette-keyboard", `${keyboard}px`);
    }

    viewport?.addEventListener("resize", positionSheet);
    viewport?.addEventListener("scroll", positionSheet);
    positionSheet();
    modal.showModal();
    search.current?.focus();
    return () => {
      viewport?.removeEventListener("resize", positionSheet);
      viewport?.removeEventListener("scroll", positionSheet);
      modal.close();
    };
  }, []);

  function dismiss() {
    dialog.current?.close();
    onClose();
  }

  async function choose(entry: Entry) {
    if (entry.action === "share") {
      setSharing(true);
      return;
    }

    if (entry.action === "email") {
      try {
        await navigator.clipboard.writeText(links.email);
        setStatus(contactCopy.copied);
      } catch {
        setStatus(contactCopy.copyFailed);
      }
      return;
    }

    dismiss();
    if (entry.action === "theme") toggleTheme();
    else if (entry.href?.startsWith("/")) router.push(entry.href);
    else if (entry.href) window.location.assign(entry.href);
  }

  function onKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      (document.activeElement === search.current ? close : search).current?.focus();
      return;
    }
    if (event.target !== search.current) return;
    if (event.key === "Enter" && active) {
      event.preventDefault();
      void choose(active);
    }
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length) {
      event.preventDefault();
      const next = (selected + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
      setSelected(next);
      document.getElementById(`command-${options[next].id}`)?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <dialog
      ref={dialog}
      className="command-palette"
      aria-label={copy.title}
      data-lenis-prevent
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onKeyDown={onKeys}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
    >
      <div className="palette-content">
        <div className="palette-search">
          <input
            ref={search}
            type="text"
            role="combobox"
            aria-label={copy.search}
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={active ? `command-${active.id}` : undefined}
            placeholder={copy.search}
            autoComplete="off"
            inputMode="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
              setStatus("");
              document.getElementById("command-results")?.scrollTo(0, 0);
            }}
          />
          <button ref={close} type="button" aria-label={copy.close} onClick={dismiss}>×</button>
        </div>
        <div className="palette-results" id="command-results" role="listbox" aria-label={copy.search}>
          {results.map(({ label, entries }) => entries.length > 0 && (
            <div key={label} role="group" aria-label={label}>
              <p aria-hidden="true">{label}</p>
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  id={`command-${entry.id}`}
                  role="option"
                  aria-selected={active?.id === entry.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => void choose(entry)}
                >
                  {entry.label}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="palette-status" role="status">{status || (!options.length ? copy.empty : "")}</div>
      </div>
      {sharing && <ShareSheet trigger={search} onClose={() => setSharing(false)} />}
    </dialog>
  );
}
