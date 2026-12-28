"use client";

import React, { useMemo, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowUp, Gamepad2, LogIn, Sparkles } from "lucide-react";
import { useI18n } from "../../../infrastructure/locales/useI18n";
import { useAppSelector } from "../../../infrastructure/rtk/store";
import { RotatingText } from "../common/RotatingText";

interface FooterProps {
  onCreateRoom?: () => void;
}

export function Footer({ onCreateRoom }: FooterProps) {
  const pathname = usePathname();
  const { t } = useI18n();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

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

  const ecosystemBadges = useMemo(
    () => [
      t("footer.badge_web"),
      t("footer.badge_ios"),
      t("footer.badge_android"),
      t("footer.badge_realtime"),
      t("footer.badge_free"),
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

  const linkGroups = [
    {
      title: t("footer.group_islands"),
      links: [
        { href: "/#game-isles", sectionId: "game-isles", label: t("footer.link_caro") },
        { href: "/#game-isles", sectionId: "game-isles", label: t("footer.link_bingo") },
        { href: "/#game-isles", sectionId: "game-isles", label: t("footer.link_chat") },
      ],
    },
    {
      title: t("footer.group_explore"),
      links: [
        { href: "/#hero-top", sectionId: "hero-top", label: t("footer.link_quick_play") },
        { href: "/#hall-of-fame", sectionId: "hall-of-fame", label: t("footer.link_hall_of_fame") },
        { href: "/#sticker-lounge", sectionId: "sticker-lounge", label: t("footer.link_stickers") },
      ],
    },
    {
      title: t("footer.group_account"),
      links: [
        { href: "/login", label: t("footer.link_login") },
        { href: "/register", label: t("footer.link_register") },
        { href: "/verify-email", label: t("footer.link_verify") },
        { href: "/forgot-password", label: t("footer.link_forgot") },
      ],
    },
  ];

  return (
    <footer className="relative z-10 mt-20 select-none overflow-hidden border-t border-border bg-surface/95 backdrop-blur-md pt-20 pb-10 transition-colors duration-300">
      <div className="container mx-auto max-w-6xl px-5 sm:px-8 flex flex-col gap-16 lg:gap-20">
        {/* ======================================================== */}
        {/* 1. MASSIVE SPRING-ANIMATED ROTATING BRAND HEADLINE       */}
        {/* ======================================================== */}
        <motion.div
          layout
          className="group relative flex flex-col items-center justify-center text-center overflow-visible py-2"
        >
          {/* Subtle Giant Blurred Watermark for Atmospheric Depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[22vw] font-black tracking-tighter text-foreground/[0.03] blur-3xl whitespace-nowrap"
          >
            {t("footer.brand_prefix")}
          </div>

          <div className="relative flex flex-col items-center justify-center gap-4 md:flex-row md:gap-8 lg:gap-10">
            <motion.span
              layout
              transition={{ type: "spring", damping: 22, stiffness: 140 }}
              className="text-6xl sm:text-7xl md:text-8xl lg:text-[8.5rem] xl:text-[10rem] font-black tracking-tighter text-foreground leading-none"
            >
              {t("footer.brand_prefix")}
            </motion.span>

            <div className="relative">
              <RotatingText
                texts={rotatingWords}
                mainClassName="px-7 py-2 sm:px-12 sm:py-3 bg-foreground text-background rounded-[2rem] sm:rounded-[3.5rem] text-3xl sm:text-5xl md:text-6xl lg:text-[5rem] xl:text-[6.25rem] font-black tracking-tighter leading-[1.2] card-shadow"
                staggerFrom="last"
                initial={{ y: "100%", opacity: 0, rotate: 3 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: "-120%", opacity: 0, rotate: -3 }}
                animatePresenceMode="popLayout"
                staggerDuration={0.02}
                splitLevelClassName="overflow-hidden pt-[0.28em] pb-[0.12em]"
                transition={{ type: "spring", damping: 22, stiffness: 140 }}
                rotationInterval={3000}
                splitBy="characters"
                auto={true}
                loop={true}
              />
            </div>
          </div>
        </motion.div>

        {/* ======================================================== */}
        {/* 2. EDITORIAL MULTI-COLUMN NAVIGATION & QUICK HOP GRID    */}
        {/* ======================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-12 gap-x-10 lg:gap-x-12">
          {/* Brand Manifesto Column (3/12) */}
          <div className="md:col-span-12 lg:col-span-3 space-y-5">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-textSecondary">
              {t("footer.about_title")}
            </p>
            <div className="flex items-center gap-2.5 text-lg font-black text-foreground">
              <span className="text-2xl leading-none">🐰</span>
              <span>{t("appName")}</span>
            </div>
            <p className="text-sm leading-relaxed text-textSecondary font-medium max-w-sm">
              {t("footer.manifesto")}
            </p>
          </div>

          {/* 3 Navigation Columns with Sliding-Dot Hover Reveal (6/12) */}
          {linkGroups.map((group) => (
            <div key={group.title} className="md:col-span-4 lg:col-span-2 space-y-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-textSecondary">
                {group.title}
              </p>
              <nav aria-label={group.title} className="flex flex-col gap-3">
                {group.links.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={item.href === pathname ? "page" : undefined}
                    onClick={
                      "sectionId" in item && item.sectionId
                        ? scrollToSection(item.sectionId)
                        : item.href === pathname
                        ? scrollToTop
                        : undefined
                    }
                    className="group flex items-center gap-2.5 w-fit text-sm font-semibold text-textSecondary hover:text-foreground transition-all duration-300 cursor-pointer"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary opacity-0 -translate-x-3 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-x-0" />
                    <span className="-ml-4 transition-all duration-300 group-hover:ml-0">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>
          ))}

          {/* Right Column: Quick Hop Actions & Ecosystem Pills (3/12) */}
          <div className="md:col-span-12 lg:col-span-3 flex flex-col gap-8">
            <div className="space-y-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-textSecondary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>{t("footer.quick_actions_title")}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {onCreateRoom ? (
                  <button
                    type="button"
                    onClick={onCreateRoom}
                    className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-subtle border border-border hover:border-primary/50 hover:bg-surface-elevated hover:-translate-y-0.5 transition-all text-xs font-extrabold text-foreground cursor-pointer"
                  >
                    <Gamepad2 className="w-4 h-4 text-primary transition-transform group-hover:scale-110" />
                    <span>{t("footer.action_play")}</span>
                  </button>
                ) : (
                  <Link
                    href="/"
                    className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-subtle border border-border hover:border-primary/50 hover:bg-surface-elevated hover:-translate-y-0.5 transition-all text-xs font-extrabold text-foreground cursor-pointer"
                  >
                    <Gamepad2 className="w-4 h-4 text-primary transition-transform group-hover:scale-110" />
                    <span>{t("footer.action_play")}</span>
                  </Link>
                )}

                {!isAuthenticated && (
                  <Link
                    href="/login"
                    className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-subtle border border-border hover:border-primary/50 hover:bg-surface-elevated hover:-translate-y-0.5 transition-all text-xs font-extrabold text-foreground cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-primary transition-transform group-hover:scale-110" />
                    <span>{t("footer.action_sign_in")}</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={scrollToTop}
                  className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-subtle border border-border hover:border-primary/50 hover:bg-surface-elevated hover:-translate-y-0.5 transition-all text-xs font-extrabold text-foreground cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4 text-primary transition-transform group-hover:-translate-y-0.5" />
                  <span>{t("footer.action_back_top")}</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-textSecondary">
                {t("footer.platforms_label")}
              </p>
              <div className="flex flex-wrap gap-2">
                {ecosystemBadges.map((badge) => (
                  <span
                    key={badge}
                    className="px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-foreground bg-surface-subtle rounded-xl border border-border/80"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 3. MINIMAL COPYRIGHT BAR                                 */}
        {/* ======================================================== */}
        <div className="pt-8 border-t border-border/70 text-xs sm:text-sm font-medium text-textSecondary">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3 text-center md:text-left">
            <p>© 2026 {t("footer.copyright")}</p>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] opacity-65">
              {t("footer.platforms_value")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
