"use client";

import {
  Children,
  isValidElement,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type TouchEvent,
} from "react";
import { caseStudyCopy } from "@/content/case-study-copy";
import styles from "@/app/work/[slug]/case-study.module.css";

type TabProps = { label: string; children: ReactNode };

export function Tab({ children }: TabProps) {
  return <>{children}</>;
}

export function Tabs({ children }: { children: ReactNode }) {
  const id = useId();
  const [selected, setSelected] = useState(0);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const start = useRef<{ x: number; y: number } | null>(null);
  const tabs = Children.toArray(children)
    .filter((child): child is ReactElement<TabProps> => isValidElement<TabProps>(child) && typeof child.props.label === "string");

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (index + 1) % tabs.length;
        break;
      case "ArrowLeft":
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setSelected(next);
    buttons.current[next]?.focus();
  }

  function beginSwipe(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    start.current = event.touches.length === 1 && touch
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }

  function endSwipe(event: TouchEvent<HTMLDivElement>) {
    const origin = start.current;
    start.current = null;
    const touch = event.changedTouches[0];
    if (!origin || !touch) return;

    const dx = touch.clientX - origin.x;
    const dy = touch.clientY - origin.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25) return;

    const next = Math.min(tabs.length - 1, Math.max(0, selected + (dx < 0 ? 1 : -1)));
    if (next === selected) return;

    setSelected(next);
    const focus = document.activeElement;
    if (focus !== event.currentTarget && event.currentTarget.contains(focus)) {
      buttons.current[next]?.focus({ preventScroll: true });
    }
  }

  if (!tabs.length) return null;

  return (
    <div className={styles.tabs}>
      <div className={styles.tabList} role="tablist" aria-label={caseStudyCopy.views}>
        {tabs.map((tab, index) => (
          <button
            key={tab.key}
            ref={(button) => { buttons.current[index] = button; }}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={index === selected}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {tab.props.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.key}
          id={`${id}-panel-${index}`}
          className={styles.tabPanel}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== selected}
          tabIndex={index === selected ? 0 : -1}
          onTouchStart={beginSwipe}
          onTouchEnd={endSwipe}
          onTouchCancel={() => { start.current = null; }}
        >
          {tab.props.children}
        </div>
      ))}
    </div>
  );
}
