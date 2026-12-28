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

      if (currentScrollY <= 40) {
        setIsVisible(true);
      } else if (currentScrollY > prevScrollY + 5) {
        setIsVisible(false);
        setShowUserMenu(false);
      } else if (currentScrollY < prevScrollY - 5) {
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
          <div className="mb-2 bg-warning-soft border border-warning/30 px-4 py-1.5 rounded-full text-center text-xs font-bold text-warning-text flex flex-wrap items-center justify-center gap-x-2 gap-y-1 shadow-sm">
            <span>⚠️ {t("header.verify_email_banner")}</span>
            <Link
              href="/verify-email"
              className="underline text-primary hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {t("header.verify_now")}
            </Link>
          </div>
        )}

        {/* Floating Pill Nav Bar */}
        <div className="w-full rounded-full border border-border bg-surface-elevated/92 backdrop-blur-md card-shadow px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          {/* Brand Logo & Name */}
          <Link
            href="/"
            className="flex items-center gap-2.5 cursor-pointer group hover:opacity-95 transition-opacity"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-primary-soft flex items-center justify-center text-lg sm:text-xl group-hover:scale-105 transition-transform">
              🐰
            </div>
            <div className="flex flex-col">
              <span className="font-black text-base sm:text-lg leading-none text-foreground tracking-tight">
                {t("appName")}
              </span>
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-primary flex items-center gap-1 mt-0.5">
                {t("header.cozy_gaming")} <Sparkles className="w-2.5 h-2.5 text-honey" />
              </span>
            </div>
          </Link>

          {/* Center Mini-Game Badge Pill */}
          <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-subtle text-xs font-bold text-textSecondary">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span>{t("home.mini_game_banner")}</span>
          </div>

          {/* Right Side Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Language Switcher Button */}
            <button
              onClick={toggleLocale}
              className="flex items-center justify-center gap-1.5 h-9 sm:h-10 px-3 sm:px-3.5 rounded-full border border-border bg-surface-subtle hover:border-border-strong hover:bg-surface-elevated text-xs font-extrabold text-foreground transition-all duration-200 cursor-pointer active:scale-95"
              title="Language Switcher"
            >
              <Globe className="w-3.5 h-3.5 text-primary" />
              <span className="uppercase">{locale}</span>
            </button>

            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* User Auth Section */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 h-9 sm:h-10 p-1 pr-2.5 rounded-full border border-border hover:border-border-strong hover:bg-surface-elevated transition-colors cursor-pointer bg-surface-subtle"
                >
                  <Avatar
                    src={user.avatarUrl}
                    name={user.displayName}
                    size="xs"
                    isOnline={true}
                  />
                  <span className="hidden md:inline-block text-xs font-extrabold text-foreground max-w-[100px] truncate">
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
                    <div className="absolute right-0 mt-3 w-56 rounded-3xl bg-surface-elevated border border-border card-shadow p-3 z-50 animate-in fade-in zoom-in-95">
                      <div className="px-3 py-2 border-b border-border mb-2">
                        <p className="text-sm font-black text-foreground truncate">
                          {user.displayName}
                        </p>
                        <p className="text-xs text-textSecondary font-medium truncate">
                          {user.email || `@${user.username}`}
                        </p>
                      </div>

                      {!user.isEmailVerified && pathname !== "/verify-email" && (
                        <Link
                          href="/verify-email"
                          onClick={() => setShowUserMenu(false)}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold text-warning-text hover:bg-warning-soft transition-colors cursor-pointer mb-1"
                        >
                          <MailCheck className="w-4 h-4" />
                          <span>{t("header.verify_email")}</span>
                        </Link>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold text-error-text hover:bg-error-soft transition-colors cursor-pointer"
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
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-[36px] sm:h-[40px] px-3 sm:px-4 text-xs font-extrabold text-foreground hover:text-primary"
                  >
                    {t("signIn")}
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    variant="primary"
                    size="sm"
                    className="h-[36px] sm:h-[40px] px-3.5 sm:px-5 text-xs font-extrabold"
                  >
                    {t("signUp")}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Dynamic spacer matching floating header height */}
      <div
        className={`w-full transition-all duration-200 ${
          showVerifyBanner ? "h-28 sm:h-32" : "h-20 sm:h-24"
        }`}
        aria-hidden="true"
      />
    </>
  );
}
