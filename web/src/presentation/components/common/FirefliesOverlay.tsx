"use client";

import React, { useMemo } from "react";

export function FirefliesOverlay() {
  // Deterministic firefly coordinates prevent SSR/client hydration mismatches
  const fireflies = useMemo(
    () => [
      { top: "12%", left: "15%", delay: "0s", duration: "7s", size: "w-2 h-2", color: "bg-shimmer-primary" },
      { top: "25%", left: "82%", delay: "2s", duration: "9s", size: "w-2.5 h-2.5", color: "bg-shimmer-secondary" },
      { top: "45%", left: "8%", delay: "4s", duration: "6s", size: "w-1.5 h-1.5", color: "bg-shimmer-secondary" },
      { top: "60%", left: "90%", delay: "1s", duration: "8s", size: "w-2 h-2", color: "bg-shimmer-primary" },
      { top: "75%", left: "22%", delay: "3s", duration: "10s", size: "w-2 h-2", color: "bg-shimmer-secondary" },
      { top: "85%", left: "70%", delay: "5s", duration: "7.5s", size: "w-1.5 h-1.5", color: "bg-shimmer-primary" },
      { top: "35%", left: "48%", delay: "2.5s", duration: "8.5s", size: "w-2 h-2", color: "bg-shimmer-secondary" },
    ],
    []
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {fireflies.map((fly, index) => (
        <div
          key={index}
          className={`absolute rounded-full ${fly.size} ${fly.color} blur-[1px] opacity-60`}
          style={{
            top: fly.top,
            left: fly.left,
            animation: `firefly-float ${fly.duration} ease-in-out infinite ${fly.delay}`,
          }}
        />
      ))}
    </div>
  );
}
