import { chrome, links, name } from "@/content/site";

import ShareTrigger from "./ShareTrigger";

const year = new Date().getUTCFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="site-footer-inner mx-auto grid max-w-6xl gap-4">
        <div>
          <p className="font-medium">{name}</p>
          <p className="text-muted">{chrome.footerLine}</p>
        </div>
        <ul className="flex min-w-0 flex-wrap gap-x-6 gap-y-1">
          {Object.entries(links).map(([key, value]) => {
            if (value === "[ADD]") return null;
            const label = chrome.social[key as keyof typeof links];
            const href = key === "email" && !value.startsWith("mailto:") ? `mailto:${value}` : value;

            return (
              <li key={key} className="min-w-0 max-w-full">
                <a href={href} className="site-footer-link inline-flex min-h-11 min-w-11 items-center font-mono text-xs text-muted wrap-anywhere focus-visible:text-text">
                  {label}
                </a>
              </li>
            );
          })}
          <li>
            <ShareTrigger className="site-footer-link inline-flex min-h-11 min-w-11 items-center font-mono text-xs text-muted focus-visible:text-text" />
          </li>
        </ul>
        <p className="font-mono text-xs text-muted">{chrome.copyright(year)}</p>
      </div>
    </footer>
  );
}
