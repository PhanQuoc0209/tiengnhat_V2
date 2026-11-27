"use client";

import { useEffect } from "react";

export function SecurityGuard() {
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    let blackoutEl: HTMLDivElement | null = null;
    let timer: NodeJS.Timeout | null = null;

    const showBlackout = (durationMs = 3500) => {
      // 1. Wipe clipboard immediately to erase any captured screen buffer
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText("").catch(() => {});
        }
      } catch (_) {}

      // 2. Hardware / GPU Compositor level blackout
      try {
        document.documentElement.style.filter = "brightness(0) !important";
        document.body.style.filter = "brightness(0) !important";
      } catch (_) {}

      // 3. Top-level fullscreen black overlay
      if (!blackoutEl) {
        blackoutEl = document.createElement("div");
        blackoutEl.id = "screen-protection-blackout";
        blackoutEl.style.cssText =
          "position:fixed !important;top:0 !important;left:0 !important;width:100vw !important;height:100vh !important;background-color:#000000 !important;z-index:2147483647 !important;pointer-events:all !important;cursor:default !important;user-select:none !important;display:block !important;";
        blackoutEl.onclick = () => {
          hideBlackout();
        };
        document.body.appendChild(blackoutEl);
      } else {
        blackoutEl.style.display = "block";
      }

      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        hideBlackout();
      }, durationMs);
    };

    const hideBlackout = () => {
      try {
        document.documentElement.style.filter = "";
        document.body.style.filter = "";
      } catch (_) {}

      if (blackoutEl) {
        blackoutEl.style.display = "none";
      }
      if (timer) clearTimeout(timer);
    };

    // 1. KEYBOARD LISTENER: F12 Silent Block & Screenshot Combos
    const handleKeyDown = (e: KeyboardEvent) => {
      // F12 key: Silent block (no alert)
      if (e.key === "F12" || e.keyCode === 123) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Ctrl + Shift + I/J/C (DevTools inspect shortcuts)
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        ["I", "J", "C", "i", "j", "c"].includes(e.key)
      ) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Ctrl + U (View Source)
      if ((e.ctrlKey || e.metaKey) && (e.key === "U" || e.key === "u")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // SCREENSHOT & SCREEN RECORDING SHORTCUT COMBINATIONS:
      // a. PrintScreen (PrtScn)
      if (
        e.key === "PrintScreen" ||
        e.code === "PrintScreen" ||
        e.keyCode === 44
      ) {
        e.preventDefault();
        e.stopPropagation();
        showBlackout(3500);
        return false;
      }

      // b. Windows Snipping Tool (Chụp màn hình: Win + Shift + S), Ctrl + Shift + S, Alt + Shift + S
      if (
        (e.metaKey || e.ctrlKey || e.altKey || e.key === "Meta") &&
        e.shiftKey &&
        (e.key === "S" || e.key === "s" || e.code === "KeyS")
      ) {
        e.preventDefault();
        e.stopPropagation();
        showBlackout(4000);
        return false;
      }

      // c. Screen Recording (Quay màn hình: Win + Shift + R, Win + Alt + R, Alt + R)
      if (
        (e.metaKey || e.ctrlKey || e.altKey) &&
        (e.shiftKey || e.altKey) &&
        (e.key === "R" || e.key === "r" || e.code === "KeyR")
      ) {
        e.preventDefault();
        e.stopPropagation();
        showBlackout(4000);
        return false;
      }

      // d. macOS Screenshot & Screen Recording shortcuts: Cmd + Shift + 3, 4, 5
      if (
        e.metaKey &&
        e.shiftKey &&
        ["3", "4", "5"].includes(e.key)
      ) {
        e.preventDefault();
        e.stopPropagation();
        showBlackout(4000);
        return false;
      }

      // e. GeForce Experience / ShadowPlay Screen Recording: Alt + F9
      if (e.altKey && (e.key === "F9" || e.keyCode === 120)) {
        e.preventDefault();
        e.stopPropagation();
        showBlackout(4000);
        return false;
      }

      // f. Ctrl + P (Print / Save PDF)
      if ((e.ctrlKey || e.metaKey) && (e.key === "P" || e.key === "p")) {
        e.preventDefault();
        e.stopPropagation();
        showBlackout(3500);
        return false;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === "PrintScreen" ||
        e.code === "PrintScreen" ||
        e.keyCode === 44
      ) {
        showBlackout(3500);
      }
    };

    // 2. CONTEXT MENU: Disable Right Click Inspect
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // 3. BEFORE PRINT
    const handleBeforePrint = () => {
      showBlackout(4000);
    };

    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("keyup", handleKeyUp, true);
    window.addEventListener("contextmenu", handleContextMenu, true);
    window.addEventListener("beforeprint", handleBeforePrint, true);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("keyup", handleKeyUp, true);
      window.removeEventListener("contextmenu", handleContextMenu, true);
      window.removeEventListener("beforeprint", handleBeforePrint, true);
      if (timer) clearTimeout(timer);
      hideBlackout();
      if (blackoutEl && blackoutEl.parentNode) {
        blackoutEl.parentNode.removeChild(blackoutEl);
      }
    };
  }, []);

  return null;
}
