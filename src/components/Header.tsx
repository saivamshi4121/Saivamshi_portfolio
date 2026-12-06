"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { chrome, name, sections } from "@/content/site";
import ThemeToggle from "./ThemeToggle";
import ShareTrigger from "./ShareTrigger";

export default function Header() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function update() {
      setScrolled(window.scrollY > 24);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    function closeOnDesktop() {
      if (desktop.matches) dialog.current?.close();
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function trapFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;

    const controls = event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
    const first = controls[0];
    const last = controls[controls.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <header className="site-header" data-scrolled={scrolled}>
      <div className="site-header-inner mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-3 md:gap-6">
        <Link href="/" className="inline-flex min-h-11 min-w-11 items-center gap-2 justify-self-start font-medium">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          {name}
        </Link>
        <nav aria-label={chrome.navigation} className="hidden items-center gap-4 md:flex lg:gap-6">
          {Object.values(sections).map(({ href, title }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="site-nav-link inline-flex min-h-11 min-w-11 items-center justify-center font-mono text-xs tracking-widest uppercase"
            >
              {title}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="inline-grid size-11 place-items-center md:hidden"
          aria-label={chrome.openMenu}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => {
            const menu = dialog.current;
            if (!menu) return;

            menu.toggleAttribute("data-low-power", navigator.hardwareConcurrency <= 4);
            menu.showModal();
            setMenuOpen(true);
          }}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M4 8h16M4 16h16" />
          </svg>
        </button>
        <ShareTrigger icon className="inline-flex h-11 min-w-11 items-center justify-center gap-2 font-mono text-xs" />
        <ThemeToggle />
      </div>

      <dialog
        ref={dialog}
        id="mobile-menu"
        className="mobile-menu"
        aria-label={chrome.navigation}
        data-lenis-prevent
        onClose={() => setMenuOpen(false)}
        onKeyDown={trapFocus}
      >
        <button
          type="button"
          className="ml-auto grid size-11 place-items-center"
          aria-label={chrome.closeMenu}
          onClick={() => dialog.current?.close()}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="m5 5 14 14M19 5 5 19" />
          </svg>
        </button>
        <nav aria-label={chrome.navigation} className="mt-8 grid justify-items-start gap-6">
          {Object.values(sections).map(({ href, title }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="site-nav-link mobile-menu-link font-light"
              style={{ fontFamily: "var(--font-display)" }}
              onClick={() => dialog.current?.close()}
            >
              {title}
            </Link>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
