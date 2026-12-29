"use client";

import React, { useMemo, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "../../../infrastructure/locales/useI18n";
import { RotatingText } from "../common/RotatingText";

interface FooterProps {
  onCreateRoom?: () => void;
}

export function Footer({ onCreateRoom }: FooterProps) {
  const pathname = usePathname();
  const { t } = useI18n();

  const rotatingWords = useMemo(
    () => [
      t("footer.rotate_1"),
      t("footer.rotate_2"),
      t("footer.rotate_3"),
      t("footer.rotate_4"),
      t("footer.rotate_5"),
      t("footer.rotate_6"),
    ],
    [t]
  );

  const scrollToTop = (event?: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
    event?.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (sectionId: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== "/") return;
    event.preventDefault();
    const target = document.getElementById(sectionId);
    if (!target) {
      scrollToTop();
      return;
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const inlineLinks = [
    { href: "/#game-isles", sectionId: "game-isles", label: t("footer.nav_caro") },
    { href: "/#game-isles", sectionId: "game-isles", label: t("footer.nav_bingo") },
    { href: "/#game-isles", sectionId: "game-isles", label: t("footer.nav_chat") },
    { href: "/#hall-of-fame", sectionId: "hall-of-fame", label: t("footer.nav_fame") },
  ];

  return (
    <footer className="relative z-10 mt-20 select-none overflow-hidden border-t border-border bg-surface/95 backdrop-blur-md pt-12 sm:pt-16 pb-7 sm:pb-9 transition-colors duration-300">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-8 lg:px-12 flex flex-col gap-10 sm:gap-14">
        {/* ======================================================== */}
        {/* 1. FULL-SPAN KINETIC BRAND HEADLINE                      */}
        {/* ======================================================== */}
        <div className="group relative w-full flex items-center justify-center overflow-visible py-1">
          <div className="relative w-full flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 lg:gap-7">
            <span className="text-[clamp(2.35rem,8.5vw,9.75rem)] font-black tracking-tight text-foreground leading-none shrink-0">
              {t("footer.brand_prefix")}
            </span>

            <div className="relative inline-flex justify-center">
              <RotatingText
                texts={rotatingWords}
                mainClassName="px-[0.34em] py-[0.12em] bg-foreground text-background rounded-[0.34em] text-[clamp(2.35rem,8.5vw,9.75rem)] font-black tracking-tight leading-none card-shadow"
                staggerFrom="center"
                initial={{ y: "115%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-115%", opacity: 0 }}
                animatePresenceMode="sync"
                staggerDuration={0.016}
                transition={{ type: "spring", damping: 26, stiffness: 210 }}
                rotationInterval={2800}
                splitBy="characters"
                auto={true}
                loop={true}
              />
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 2. TWO MINIMAL HORIZONTAL TEXT ROWS                      */}
        {/* ======================================================== */}
        <div className="pt-5 border-t border-border/70 flex flex-col gap-2.5 text-xs sm:text-sm text-textSecondary">
          {/* Row 1: Brand One-Liner & Inline Quick Links */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-center md:text-left">
            <p className="font-semibold text-foreground/90 flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-1">
              <span>🐰</span>
              <span className="font-black text-foreground">{t("appName")}</span>
              <span className="hidden sm:inline opacity-45">—</span>
              <span className="text-textSecondary font-medium">{t("footer.row1_tagline")}</span>
            </p>

            <nav
              aria-label="Footer Quick Links"
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-bold text-textSecondary"
            >
              {onCreateRoom && (
                <button
                  type="button"
                  onClick={onCreateRoom}
                  className="hover:text-foreground transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t("footer.nav_play")}
                </button>
              )}
              {inlineLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={scrollToSection(item.sectionId)}
                  className="hover:text-foreground transition-colors cursor-pointer whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={scrollToTop}
                className="text-primary hover:underline font-extrabold transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("footer.nav_top")}
              </button>
            </nav>
          </div>

          {/* Row 2: Copyright & Platform Summary Line */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-1.5 text-center md:text-left text-xs text-textSecondary/80">
            <p>© 2026 {t("footer.copyright")}</p>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em]">
              {t("footer.row2_meta")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
