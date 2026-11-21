"use client";

import React from "react";

export function CloudSeaBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none" aria-hidden="true">
      {/* ======================================================== */}
      {/* 1. SKY GRADIENT: SUNNY AZURE SKY                         */}
      {/* ======================================================== */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#BAE6FD]/40 via-[#E0F2FE]/50 to-[#EFF6FC] dark:from-[#060B14] dark:via-[#0B1526] dark:to-[#0F1E33]" />

      {/* Sun Ray Warmth Glow in Light Mode */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full bg-gradient-to-b from-[#FDE68A]/35 via-[#FDE68A]/10 to-transparent blur-3xl opacity-80 dark:opacity-0" />

      {/* ======================================================== */}
      {/* 2. TWINKLING SKY SHIMMERS & STARS                        */}
      {/* ======================================================== */}
      <div className="absolute top-[6%] left-[15%] w-2 h-2 rounded-full bg-[#F59E0B] dark:bg-[#5EEAD4] opacity-80 animate-ping" style={{ animationDuration: "3s" }} />
      <div className="absolute top-[12%] right-[18%] w-2.5 h-2.5 rounded-full bg-[#FBBF24] dark:bg-[#2DD4BF] opacity-70 animate-pulse" />
      <div className="absolute top-[20%] left-[28%] w-1.5 h-1.5 rounded-full bg-[#F59E0B] dark:bg-white opacity-70 animate-ping" style={{ animationDuration: "4s" }} />
      <div className="absolute top-[15%] right-[35%] w-2 h-2 rounded-full bg-[#F59E0B] dark:bg-[#5EEAD4] opacity-75 animate-pulse" />
      <div className="absolute top-[32%] left-[8%] w-2 h-2 rounded-full bg-[#FBBF24] dark:bg-[#2DD4BF] opacity-60 animate-ping" style={{ animationDuration: "5s" }} />

      {/* ======================================================== */}
      {/* 3. FLUFFY PUFFY CLOUDS WITH SOFT AMBIENT SHADOWS         */}
      {/* ======================================================== */}

      {/* Cloud 1: Top-Left Drifting Cloud */}
      <div className="absolute top-[6%] -left-12 sm:left-[3%] w-72 sm:w-96 text-white dark:text-[#182942] opacity-95 dark:opacity-80 drop-shadow-[0_16px_32px_rgba(56,189,248,0.22)] dark:drop-shadow-md animate-island">
        <svg viewBox="0 0 320 160" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path d="M50 130 C20 130 0 110 5 80 C10 55 40 50 55 65 C65 35 110 25 140 50 C160 30 205 35 220 60 C245 55 270 70 270 95 C285 105 280 130 250 130 Z" />
        </svg>
      </div>

      {/* Cloud 2: Top-Right Drifting Cloud */}
      <div className="absolute top-[10%] -right-16 sm:right-[4%] w-80 sm:w-104 text-white dark:text-[#16253B] opacity-95 dark:opacity-75 drop-shadow-[0_16px_32px_rgba(56,189,248,0.22)] dark:drop-shadow-md animate-island-delayed-1">
        <svg viewBox="0 0 340 170" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path d="M60 140 C25 140 5 115 15 85 C25 60 60 55 75 70 C90 35 140 25 175 55 C200 35 250 40 265 70 C295 65 325 80 320 110 C335 125 320 140 290 140 Z" />
        </svg>
      </div>

      {/* Cloud 3: Mid-Left Floating Cloud */}
      <div className="absolute top-[48%] -left-20 sm:left-[1%] w-80 sm:w-96 text-white dark:text-[#142338] opacity-95 dark:opacity-70 drop-shadow-[0_16px_32px_rgba(56,189,248,0.22)] dark:drop-shadow-lg animate-island-delayed-2">
        <svg viewBox="0 0 300 150" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path d="M40 120 C15 120 0 100 5 75 C10 50 40 45 55 60 C70 30 115 20 145 45 C165 25 210 30 225 55 C250 50 275 65 275 90 C290 100 280 120 250 120 Z" />
        </svg>
      </div>

      {/* Cloud 4: Mid-Right Floating Cloud */}
      <div className="absolute top-[50%] -right-24 sm:right-[2%] w-96 text-white dark:text-[#182942] opacity-95 dark:opacity-70 drop-shadow-[0_16px_32px_rgba(56,189,248,0.22)] dark:drop-shadow-lg animate-island">
        <svg viewBox="0 0 320 160" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path d="M50 130 C20 130 0 110 5 80 C10 55 40 50 55 65 C65 35 110 25 140 50 C160 30 205 35 220 60 C245 55 270 70 270 95 C285 105 280 130 250 130 Z" />
        </svg>
      </div>

      {/* ======================================================== */}
      {/* 4. THE ROLLING CLOUD SEA AT BOTTOM HORIZON               */}
      {/* ======================================================== */}
      <div className="absolute bottom-0 inset-x-0 h-64 sm:h-96 pointer-events-none overflow-hidden">
        {/* Layer 1: Back Cloud Sea */}
        <div className="absolute -bottom-8 inset-x-0 h-72 text-[#BAE6FD]/60 dark:text-[#101C2E]/80 opacity-80">
          <svg viewBox="0 0 1440 280" fill="currentColor" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0 130 C120 70 240 140 360 90 C480 40 600 120 720 80 C840 40 960 110 1080 70 C1200 30 1320 100 1440 60 V280 H0 Z" />
          </svg>
        </div>

        {/* Layer 2: Mid Cloud Sea */}
        <div className="absolute -bottom-4 inset-x-0 h-64 text-[#DDF2FD] dark:text-[#142338]/90 opacity-90 drop-shadow-md">
          <svg viewBox="0 0 1440 260" fill="currentColor" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0 120 C80 80 160 120 240 90 C320 60 400 110 480 80 C560 50 640 100 720 70 C800 40 880 90 960 60 C1040 30 1120 80 1200 50 C1280 30 1360 70 1440 40 V260 H0 Z" />
          </svg>
        </div>

        {/* Layer 3: Front Rolling Cloud Wave */}
        <div className="absolute bottom-0 inset-x-0 h-48 sm:h-56 text-white dark:text-[#182B45] opacity-100 drop-shadow-2xl">
          <svg viewBox="0 0 1440 220" fill="currentColor" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0 100 C90 60 180 100 270 70 C360 40 450 85 540 60 C630 35 720 75 810 50 C900 25 990 70 1080 45 C1170 20 1260 60 1350 35 C1395 20 1440 45 1440 45 V220 H0 Z" />
          </svg>
        </div>
      </div>
    </div>
  );
}
