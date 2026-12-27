"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Globe, Sparkles, MailCheck } from "lucide-react";
import { ThemeToggle } from "../common/ThemeToggle";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";
import { useI18n, Locale } from "../../../infrastructure/locales/useI18n";
import { useAppDispatch, useAppSelector } from "../../../infrastructure/rtk/store";
import { logout } from "../../../infrastructure/rtk/slices/authSlice";
import { authRepository } from "../../../infrastructure/repositories/rtk-auth.repository";

export function Header() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const showVerifyBanner =
    isAuthenticated && Boolean(user) && !user?.isEmailVerified && pathname !== "/verify-email";

  // Floating Island Header Scroll Detection
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let prevScrollY = typeof window !== "undefined" ? window.scrollY : 0;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Always show when close to the top
      if (currentScrollY <= 40) {
        setIsVisible(true);
      } else if (currentScrollY > prevScrollY + 5) {
        // Scrolling DOWN -> hide smoothly
        setIsVisible(false);
        setShowUserMenu(false);
      } else if (currentScrollY < prevScrollY - 5) {
        // Scrolling UP -> reveal smoothly
        setIsVisible(true);
      }

      prevScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleLocale = () => {
    const next: Locale = locale === "vi" ? "en" : "vi";
    setLocale(next);
  };

  const handleLogout = async () => {
    setShowUserMenu(false);
    try {
      await authRepository.logout();
    } catch {
      dispatch(logout());
    }
  };

  return (
    <>
      {/* Floating Island Header Container */}
      <header
        style={{
          transform: `translate(-50%, ${isVisible ? "0px" : "-140px"})`,
          opacity: isVisible ? 1 : 0,
          pointerEvents: isVisible ? "auto" : "none",
        }}
        className="fixed top-3 sm:top-5 left-1/2 w-[calc(100%-1.5rem)] sm:w-[calc(100%-3rem)] max-w-5xl z-50 transition-all duration-300 ease-out select-none"
      >
        {/* Email Verification Alert Banner */}
        {showVerifyBanner && (
          <div className="mb-2 bg-[#FFF3CD] dark:bg-[#2A2310] border-2 border-[#FFEBAA] dark:border-[#4D3B16] px-4 py-1.5 rounded-full text-center text-xs font-bold text-[#856404] dark:text-[#FFEBAA] flex flex-wrap items-center justify-center gap-x-2 gap-y-1 shadow-sm">
            <span>⚠️ {t("header.verify_email_banner")}</span>
            <Link
              href="/verify-email"
              className="underline text-[#D98E52] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {t("header.verify_now")}
            </Link>
          </div>
        )}

        {/* Floating Pill Nav Bar */}
        <div className="w-full rounded-full border-2 border-[#E8DCCB] dark:border-[#243B5A] bg-white/90 dark:bg-[#111B2B]/90 backdrop-blur-md shadow-lg shadow-black/5 dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          {/* Brand Logo & Name */}
          <Link
            href="/"
            className="flex items-center gap-2.5 cursor-pointer group hover:opacity-95 transition-opacity"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FFF4E6] dark:bg-[#2DD4BF]/20 border-2 border-[#FED7AA] dark:border-[#2DD4BF]/40 flex items-center justify-center text-lg sm:text-xl group-hover:scale-110 transition-transform shadow-xs">
              🐰
            </div>
            <div className="flex flex-col">
              <span className="font-black text-base sm:text-lg leading-none text-[var(--foreground)] tracking-tight">
                {t("appName")}
              </span>
              <span className="text-[10px] uppercase font-black tracking-widest text-[#FF8D1E] dark:text-[#FFA34D] flex items-center gap-1 mt-0.5">
                {t("header.cozy_gaming")} <Sparkles className="w-2.5 h-2.5 text-[#F59E0B] dark:text-[#FCD34D]" />
              </span>
            </div>
          </Link>

          {/* Center Mini-Game Badge Pill (Chumbi Valley Mini-Game Banner Style) */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8D1E]/10 dark:bg-[#2DD4BF]/10 border border-[#FF8D1E]/20 dark:border-[#2DD4BF]/20 text-xs font-black text-[#C2410C] dark:text-[#5EEAD4]">
            <span className="w-2 h-2 rounded-full bg-[#FF8D1E] dark:bg-[#2DD4BF] animate-pulse" />
            <span>{t("home.mini_game_banner")}</span>
          </div>

          {/* Right Side Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Language Switcher Button */}
            <button
              onClick={toggleLocale}
              className="flex items-center justify-center gap-1.5 h-9 sm:h-10 px-3 sm:px-3.5 rounded-full border-2 border-[var(--border)] bg-[var(--background)] hover:border-[#FF8D1E] dark:hover:border-[#2DD4BF] text-xs font-black text-[var(--foreground)] transition-all duration-200 cursor-pointer shadow-xs active:scale-95"
              title="Language Switcher"
            >
              <Globe className="w-3.5 h-3.5 text-[#FF8D1E] dark:text-[#2DD4BF]" />
              <span className="uppercase">{locale}</span>
            </button>

            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* User Auth Section */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 h-9 sm:h-10 p-1 pr-2.5 rounded-full border-2 border-[var(--border)] hover:border-[#FF8D1E] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer bg-[var(--background)] shadow-xs"
                >
                  <Avatar
                    src={user.avatarUrl}
                    name={user.displayName}
                    size="xs"
                    isOnline={true}
                  />
                  <span className="hidden md:inline-block text-xs font-black text-[var(--foreground)] max-w-[100px] truncate">
                    {user.displayName}
                  </span>
                </button>

                {/* Dropdown Menu */}
                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowUserMenu(false)}
                    />
                    <div className="absolute right-0 mt-3 w-56 rounded-3xl bg-[var(--surface)] border-2 border-[var(--border)] shadow-xl p-3 z-50 animate-in fade-in zoom-in-95">
                      <div className="px-3 py-2 border-b border-[var(--border)] mb-2">
                        <p className="text-sm font-black text-[var(--foreground)] truncate">
                          {user.displayName}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] font-medium truncate">
                          {user.email || `@${user.username}`}
                        </p>
                      </div>

                      {!user.isEmailVerified && pathname !== "/verify-email" && (
                        <Link
                          href="/verify-email"
                          onClick={() => setShowUserMenu(false)}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold text-[#E08E00] hover:bg-[#E08E00]/10 transition-colors cursor-pointer mb-1"
                        >
                          <MailCheck className="w-4 h-4" />
                          <span>{t("header.verify_email")}</span>
                        </Link>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold text-[#D90429] hover:bg-[#D90429]/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t("header.logout")}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="h-[36px] sm:h-[40px] px-3 sm:px-4 text-xs font-black text-[var(--foreground)] hover:text-[#10B981] dark:hover:text-[#2DD4BF]">
                    {t("signIn")}
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm" className="h-[36px] sm:h-[40px] px-3.5 sm:px-5 text-xs font-black">
                    {t("signUp")}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Dynamic spacer matching floating header height (expands when verification banner is visible) */}
      <div
        className={`w-full transition-all duration-200 ${
          showVerifyBanner ? "h-28 sm:h-32" : "h-20 sm:h-24"
        }`}
        aria-hidden="true"
      />
    </>
  );
}
