"use client";

import React, { useCallback, useEffect } from "react";
import { KageLandingPage } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";
import { useAuth } from "@/contexts/AuthContext";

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

export function Scene() {
  const { user } = useAuth();

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "SENSEI_THEME_CHANGE") {
        const theme = e.data.theme;
        try {
          localStorage.setItem("sensei_theme", theme);
          localStorage.setItem("sensei-theme", theme);
        } catch {}
        if (theme === "light") {
          document.documentElement.classList.remove("dark");
          document.documentElement.classList.add("light");
          document.documentElement.setAttribute("data-theme", "light");
        } else {
          document.documentElement.classList.remove("light");
          document.documentElement.classList.add("dark");
          document.documentElement.setAttribute("data-theme", "dark");
        }
        window.dispatchEvent(new CustomEvent("SENSEI_THEME_CHANGE", { detail: { theme } }));
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  useEffect(() => {
    try {
      if (user?.fullName) {
        localStorage.setItem("sensei_user_name", user.fullName);
      } else {
        localStorage.removeItem("sensei_user_name");
      }
    } catch {}
  }, [user]);

  const handleApplyScene = useCallback(
    (frame: HTMLIFrameElement) => {
      try {
        const doc = frame.contentDocument;
        if (!doc) return;

        // Sync theme if stored - Default is dark
        try {
          const savedTheme =
            localStorage.getItem("sensei_theme") ||
            localStorage.getItem("sensei-theme") ||
            "dark";
          doc.documentElement.setAttribute("data-theme", savedTheme);
          doc.body.setAttribute("data-theme", savedTheme);
          if (typeof (frame.contentWindow as any)?.setKageTheme === "function") {
            (frame.contentWindow as any).setKageTheme(savedTheme);
          }
        } catch {}

        // Hero Greeting matching Image 4 & 5:
        // Top line: こんばんは
        // Bottom line: あなた! (guest) or user.fullName! (authenticated)
        const greetingEl = doc.querySelector("#hero-greeting");
        const userEl = doc.querySelector("#hero-user-name");
        if (greetingEl) {
          greetingEl.textContent = "こんばんは!";
        }
        if (userEl) {
          const rawName = user?.fullName || (user?.email ? user.email.split("@")[0] : "");
          if (rawName) {
            userEl.textContent = `${rawName}!`;
          } else {
            userEl.textContent = "あなた!";
          }
          (userEl as HTMLElement).style.whiteSpace = "nowrap";
          if (rawName.length > 8) {
            (userEl as HTMLElement).style.fontSize = "clamp(24px, 3.2vw, 44px)";
          }
        }

        // Auth button in top navbar right cluster
        const authBtn = doc.querySelector("#nav-auth-btn") || doc.querySelector(".nav-login-btn");
        const authText = doc.querySelector("#nav-auth-text");
        if (authBtn) {
          if (user?.fullName || user?.email) {
            authBtn.setAttribute("href", "/dashboard");
            if (authText) {
              authText.textContent = user.fullName || user.email?.split("@")[0] || "Tài khoản";
            }
          } else {
            authBtn.setAttribute("href", "/login");
            if (authText) {
              authText.textContent = "Đăng nhập";
            }
          }
        }
      } catch {}
    },
    [user]
  );

  return (
    <div className="shader-frame w-full h-full min-h-screen border-none rounded-none shadow-none m-0 p-0 overflow-hidden">
      <KageLandingPage
        headingFont="onest"
        bodyFont="onest"
        headingWeight="400"
        bodyWeight="300"
        primaryColor="#B94B50"
        headingSize={46}
        bodySize={17}
        headingLetterSpacing={-0.012}
        applyScene={handleApplyScene}
        style={{ width: "100%", height: "100%", border: 0 }}
      />
    </div>
  );
}

export { KageLandingPage };
