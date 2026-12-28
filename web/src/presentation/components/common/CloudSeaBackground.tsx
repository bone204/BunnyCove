"use client";

import React from "react";

export function CloudSeaBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none" aria-hidden="true">
      {/* 1. Ambient Sky Gradient (Warm Morning Cream in Light, Cozy Dusk Espresso in Dark) */}
      <div className="absolute inset-0 bg-gradient-to-b from-skyAmbient-from via-skyAmbient-via to-skyAmbient-to" />

      {/* Warm Sun / Lantern Horizon Glow */}
      <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[720px] h-[340px] rounded-full bg-gradient-to-b from-skyAmbient-glow/35 via-skyAmbient-glow/10 to-transparent blur-3xl opacity-80 dark:opacity-30" />

      {/* 2. Subtle Twinkling Warm Shimmers */}
      <div className="absolute top-[7%] left-[15%] w-1.5 h-1.5 rounded-full bg-shimmer-primary/65 animate-pulse" />
      <div className="absolute top-[13%] right-[19%] w-2 h-2 rounded-full bg-shimmer-secondary/60 animate-pulse" />
      <div className="absolute top-[22%] left-[29%] w-1.5 h-1.5 rounded-full bg-shimmer-secondary/50 animate-pulse" />
      <div className="absolute top-[16%] right-[36%] w-1.5 h-1.5 rounded-full bg-shimmer-primary/55 animate-pulse" />

      {/* 3. Soft Drifting Clouds */}
      <div className="absolute top-[6%] -left-12 sm:left-[3%] w-72 sm:w-96 text-cloud-float/85 dark:text-cloud-float/55 animate-island">
        <svg viewBox="0 0 320 160" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path d="M50 130 C20 130 0 110 5 80 C10 55 40 50 55 65 C65 35 110 25 140 50 C160 30 205 35 220 60 C245 55 270 70 270 95 C285 105 280 130 250 130 Z" />
        </svg>
      </div>

      <div className="absolute top-[10%] -right-16 sm:right-[4%] w-80 sm:w-96 text-cloud-float/80 dark:text-cloud-float/45 animate-island-delayed-1">
        <svg viewBox="0 0 340 170" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path d="M60 140 C25 140 5 115 15 85 C25 60 60 55 75 70 C90 35 140 25 175 55 C200 35 250 40 265 70 C295 65 325 80 320 110 C335 125 320 140 290 140 Z" />
        </svg>
      </div>

      <div className="absolute top-[50%] -left-20 sm:left-[1%] w-80 text-cloud-float/70 dark:text-cloud-float/40 animate-island-delayed-2">
        <svg viewBox="0 0 300 150" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path d="M40 120 C15 120 0 100 5 75 C10 50 40 45 55 60 C70 30 115 20 145 45 C165 25 210 30 225 55 C250 50 275 65 275 90 C290 100 280 120 250 120 Z" />
        </svg>
      </div>

      {/* 4. Layered Cloud Horizon at Bottom */}
      <div className="absolute bottom-0 inset-x-0 h-56 sm:h-80 pointer-events-none overflow-hidden">
        <div className="absolute -bottom-8 inset-x-0 h-64 text-cloud-back/80">
          <svg viewBox="0 0 1440 280" fill="currentColor" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0 130 C120 70 240 140 360 90 C480 40 600 120 720 80 C840 40 960 110 1080 70 C1200 30 1320 100 1440 60 V280 H0 Z" />
          </svg>
        </div>

        <div className="absolute -bottom-4 inset-x-0 h-56 text-cloud-mid/90">
          <svg viewBox="0 0 1440 260" fill="currentColor" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0 120 C80 80 160 120 240 90 C320 60 400 110 480 80 C560 50 640 100 720 70 C800 40 880 90 960 60 C1040 30 1120 80 1200 50 C1280 30 1360 70 1440 40 V260 H0 Z" />
          </svg>
        </div>

        <div className="absolute bottom-0 inset-x-0 h-44 sm:h-52 text-cloud-front">
          <svg viewBox="0 0 1440 220" fill="currentColor" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0 100 C90 60 180 100 270 70 C360 40 450 85 540 60 C630 35 720 75 810 50 C900 25 990 70 1080 45 C1170 20 1260 60 1350 35 C1395 20 1440 45 1440 45 V220 H0 Z" />
          </svg>
        </div>
      </div>
    </div>
  );
}
