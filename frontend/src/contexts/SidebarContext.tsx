"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface SidebarContextType {
  isSidebarExpanded: boolean;
  setIsSidebarExpanded: (expanded: boolean | ((prev: boolean) => boolean)) => void;
  toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextType>({
  isSidebarExpanded: false,
  setIsSidebarExpanded: () => {},
  toggleSidebar: () => {},
});

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sensei-sidebar-expanded");
      if (saved !== null) {
        const expanded = saved === "true";
        requestAnimationFrame(() => {
          setIsSidebarExpanded(expanded);
        });
        if (typeof document !== "undefined") {
          document.documentElement.dataset.sidebarExpanded = String(expanded);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSetExpanded = (val: boolean | ((prev: boolean) => boolean)) => {
    setIsSidebarExpanded((prev) => {
      const next = typeof val === "function" ? val(prev) : val;
      try {
        localStorage.setItem("sensei-sidebar-expanded", String(next));
      } catch {
        // ignore
      }
      if (typeof document !== "undefined") {
        document.documentElement.dataset.sidebarExpanded = String(next);
      }
      return next;
    });
  };

  const toggleSidebar = () => {
    handleSetExpanded((prev) => !prev);
  };

  return (
    <SidebarContext.Provider
      value={{
        isSidebarExpanded,
        setIsSidebarExpanded: handleSetExpanded,
        toggleSidebar,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  return useContext(SidebarContext);
}
