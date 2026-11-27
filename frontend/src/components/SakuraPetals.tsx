"use client";

import React, { useEffect, useState } from "react";

interface Petal {
  id: number;
  left: number;
  duration: number;
  delay: number;
  size: number;
  rotation: number;
}

export function SakuraPetals() {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    // Generate static randomized petals after mount to prevent hydration mismatch
    const items: Petal[] = Array.from({ length: 14 }).map((_, i) => ({
      id: i,
      left: Math.floor(Math.random() * 96),
      duration: 7 + Math.random() * 8, // 7s to 15s
      delay: Math.random() * 10, // 0s to 10s
      size: 11 + Math.random() * 7, // 11px to 18px
      rotation: Math.floor(Math.random() * 360),
    }));
    requestAnimationFrame(() => {
      setPetals(items);
    });
  }, []);

  if (petals.length === 0) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-30 select-none"
      aria-hidden="true"
    >
      {petals.map((p) => (
        <span
          key={p.id}
          className="sakura-petal block"
          style={{
            left: `${p.left}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            width: `${p.size}px`,
            height: `${p.size * 1.3}px`,
          }}
        >
          {/* Stylized SVG Sakura Petal Shape */}
          <svg
            viewBox="0 0 30 38"
            className="w-full h-full drop-shadow-[0_1px_2px_rgba(236,72,153,0.15)]"
            style={{ transform: `rotate(${p.rotation}deg)` }}
          >
            <path
              d="M15 0 C25 8, 30 22, 22 34 C18 38, 12 38, 8 34 C0 22, 5 8, 15 0 Z"
              fill="rgba(251, 207, 232, 0.72)"
              stroke="rgba(244, 114, 182, 0.45)"
              strokeWidth="0.8"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}
