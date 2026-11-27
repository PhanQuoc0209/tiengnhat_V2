"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

if (typeof window !== "undefined" && typeof HTMLIFrameElement !== "undefined") {
  try {
    const origIframeDoc = Object.getOwnPropertyDescriptor(
      HTMLIFrameElement.prototype,
      "contentDocument"
    );
    if (origIframeDoc && origIframeDoc.configurable && origIframeDoc.get) {
      const origIframeDocGet = origIframeDoc.get;
      Object.defineProperty(HTMLIFrameElement.prototype, "contentDocument", {
        configurable: true,
        enumerable: true,
        get: function () {
          try {
            const doc = origIframeDocGet.call(this);
            if (!doc || !doc.documentElement) {
              return null;
            }
            return doc;
          } catch {
            return null;
          }
        },
      });
    }
  } catch {}
}

export function KageBackground() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Window scroll sync to drive the 3D camera along the sacred approach
    const handleScroll = () => {
      try {
        const frame = iframeRef.current;
        if (!frame) return;
        const win = frame.contentWindow as any;
        if (!win || !win.__kage?.RIG) return;

        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        const scrollRatio =
          maxScroll > 0
            ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
            : 0;

        win.__kage.RIG.prog = scrollRatio;
      } catch {
        // Safe guard
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const updateTheme = () => {
      try {
        const frame = iframeRef.current;
        if (!frame) return;
        const currentTheme = document.documentElement.dataset.theme || "dark";
        const doc = frame.contentDocument;
        if (doc) {
          doc.documentElement.setAttribute("data-theme", currentTheme);
          doc.body.setAttribute("data-theme", currentTheme);
          if (currentTheme === "light") {
            doc.documentElement.classList.remove("dark");
            doc.documentElement.classList.add("light");
            doc.body.classList.remove("dark");
            doc.body.classList.add("light");
            doc.body.style.background = "#F7F5EF";
          } else {
            doc.documentElement.classList.remove("light");
            doc.documentElement.classList.add("dark");
            doc.body.classList.remove("light");
            doc.body.classList.add("dark");
            doc.body.style.background = "#05070a";
          }
        }
      } catch {}
    };

    window.addEventListener("SENSEI_THEME_CHANGE", updateTheme);
    updateTheme();
    return () => window.removeEventListener("SENSEI_THEME_CHANGE", updateTheme);
  }, [loaded]);

  const handleIframeLoad = () => {
    try {
      const frame = iframeRef.current;
      if (!frame) return;
      const doc = frame.contentDocument;
      if (!doc) return;

      // Inject clean CSS into kage iframe to hide HTML text/UI and keep the living 3D world:
      // The canvas #gl, atmosphere #vignette, #grain, and cutouts #fg-sky are fully displayed!
      const styleId = "kage-bg-clean-scene";
      if (!doc.getElementById(styleId)) {
        const style = doc.createElement("style");
        style.id = styleId;
        style.textContent = `
          /* Suppress all typography, chapters, nav, preloader, and cursor dots */
          body > nav, body > header, #nav, #navlinks, #pre, .wordmark,
          .cur-dot, [data-layout-hero], .brand, .dock, .word-mask, .eyebrow,
          h1, h2, h3, p, .gate-grid, .sec-head, .gate-copy, .hero-top, .hero-foot,
          .chapters, .chip, .peek, .word-fb {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
          }

          html, body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            min-height: 100vh !important;
            overflow: hidden !important;
            background: #05070a !important;
          }

          html.light, html.light body, html[data-theme="light"], html[data-theme="light"] body {
            background: #F7F5EF !important;
          }

          /* Ensure WebGL canvas and atmospheric layers are visible and full screen */
          #gl {
            position: fixed !important;
            inset: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            display: block !important;
            visibility: visible !important;
            z-index: 1 !important;
          }

          #vignette, #grain {
            position: fixed !important;
            inset: 0 !important;
            display: block !important;
            visibility: visible !important;
            z-index: 2 !important;
            pointer-events: none !important;
          }

          #fg-sky, .fg, .fg-el, .fg-el img {
            visibility: visible !important;
            display: block !important;
            pointer-events: none !important;
          }
        `;
        doc.head?.appendChild(style);
      }

      // Re-trigger resize on iframe window so WebGL canvas fits exactly
      frame.contentWindow?.dispatchEvent(new Event("resize"));
      setLoaded(true);
    } catch {
      setLoaded(true);
    }
  };

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-[-10] overflow-hidden select-none bg-[#F7F5EF] dark:bg-[#05070a] transition-colors">
      <iframe
        ref={iframeRef}
        src="/landing-pages/kage.html"
        title="Kage Kyoto Temple Living 3D Background"
        loading="eager"
        onLoad={handleIframeLoad}
        className={`fixed inset-0 w-full h-full border-0 pointer-events-none transition-opacity duration-700 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          border: 0,
          pointerEvents: "none",
          background: "transparent",
        }}
      />

      {/* Atmospheric scrim layer: soft washi parchment in light mode & deep obsidian in dark mode */}
      <div className="absolute inset-0 bg-[#F7F5EF]/40 dark:bg-[#05070A]/25 pointer-events-none transition-colors duration-300" />
    </div>
  );
}
