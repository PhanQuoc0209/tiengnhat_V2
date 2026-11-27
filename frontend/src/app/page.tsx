"use client";

import React from "react";
import { Scene } from "@/components/KageScene";

export default function HomePage() {
  return (
    <main className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#F7F5EF] dark:bg-[#05070a] z-30 select-none">
      <Scene />
    </main>
  );
}
