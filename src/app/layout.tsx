import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import Footer from "@/components/Footer";
import CameraTransition from "@/components/CameraTransition";
import Header from "@/components/Header";
import PaletteLauncher from "@/components/PaletteLauncher";
import { siteUrl } from "@/lib/seo";
import SmoothScroll from "@/components/SmoothScroll";
import ThemeProvider from "@/components/ThemeProvider";
import { chrome, description, name, preview } from "@/content/site";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "500"],
  style: "normal",
  variable: "--font-display",
});

const displayItalic = Fraunces({
  subsets: ["latin"],
  display: "swap",
  weight: "300",
  style: "italic",
  variable: "--font-display-italic",
  preload: false,
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
  variable: "--font-sans",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: preview.metadataTitle, template: `%s | ${name}` },
  description,
};

export const viewport: Viewport = {
  themeColor: "#0B0B0C",
  viewportFit: "cover",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${displayItalic.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <a className="skip-link" href="#main-content">{chrome.skip}</a>
        <ThemeProvider>
          <SmoothScroll>
            <Header />
            <CameraTransition />
            <main id="main-content" className="site-main" tabIndex={-1}>
              {children}
            </main>
            <Footer />
            <PaletteLauncher />
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
