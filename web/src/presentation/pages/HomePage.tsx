"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Play,
  Gamepad2,
  Users,
  Zap,
  Heart,
  MessageCircle,
  Trophy,
  Plus,
  KeyRound,
  Sparkles,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { Button, Card, Badge, Avatar, Dialog, useToast, CloudSeaBackground } from "../components/common";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useAppSelector } from "../../infrastructure/rtk/store";

export function HomePage() {
  const router = useRouter();
  const { t } = useI18n();
  const { showToast } = useToast();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [isRequireAuthDialogOpen, setIsRequireAuthDialogOpen] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState("");

  const handleCreateRoom = () => {
    if (!isAuthenticated) {
      setIsRequireAuthDialogOpen(true);
      return;
    }
    showToast(t("toasts.creating_room"), "info");
  };

  const handleJoinSubmit = () => {
    const code = roomCodeInput.trim().toUpperCase();
    if (!code) {
      showToast(t("validation.room_code_required"), "error");
      return;
    }
    if (code.length !== 6) {
      showToast(t("validation.room_code_length"), "error");
      return;
    }

    if (!isAuthenticated) {
      setIsRequireAuthDialogOpen(true);
      return;
    }

    showToast(t("toasts.connecting_room", { code }), "success");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)] text-[var(--foreground)] select-none font-sans relative overflow-x-hidden">
      {/* Dynamic Multi-layered Cloud Sea Ambient Background */}
      <CloudSeaBackground />

      {/* Floating Island Header with Smart Hide on Scroll Down */}
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center container mx-auto px-4 sm:px-6 py-4 sm:py-8 z-10">
        {/* ======================================================== */}
        {/* 1. HERO SECTION & MAIN COVE FLOATING ISLAND              */}
        {/* ======================================================== */}
        <section className="max-w-4xl mx-auto text-center space-y-6 pt-2 sm:pt-4">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-2 border-[#FF8D1E]/30 dark:border-[#2DD4BF]/40 bg-white/90 dark:bg-[#111B2B]/90 backdrop-blur-md text-[#C2410C] dark:text-[#2DD4BF] text-xs sm:text-sm font-black shadow-sm hover:scale-105 transition-transform cursor-pointer">
            <span className="text-base leading-none">☁️</span>
            <span>{t("home.hero_badge")}</span>
          </div>

          {/* Master Heading - Floating In The Clouds */}
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black text-[var(--foreground)] leading-tight tracking-tight drop-shadow-sm">
              {t("home.hero_title_line1")}
            </h1>
            <p className="text-2xl sm:text-4xl lg:text-[48px] font-black leading-tight tracking-tight drop-shadow-sm">
              <span className="bg-gradient-to-r from-[#FF8D1E] via-[#F59E0B] to-[#FF5277] dark:from-[#2DD4BF] dark:via-[#FCD34D] dark:to-[#FF85A1] bg-clip-text text-transparent">
                {t("home.hero_title_line2")}
              </span>{" "}
              <span className="inline-block">✨</span>
            </p>
          </div>

          {/* Subtitle / Description */}
          <p className="text-sm sm:text-base lg:text-lg text-[var(--text-secondary)] max-w-xl mx-auto font-medium leading-relaxed">
            {t("home.hero_description")}
          </p>

          {/* User Welcome Pill if Logged In */}
          {isAuthenticated && user && (
            <div className="inline-flex items-center gap-3 p-2 pr-5 rounded-full bg-white/90 dark:bg-[#111B2B]/90 backdrop-blur-md border-2 border-[var(--border)] shadow-md">
              <Avatar src={user.avatarUrl} name={user.displayName} size="sm" isOnline={true} />
              <div className="text-left text-xs">
                <p className="font-black text-[var(--foreground)]">{user.displayName}</p>
                <p className="text-[var(--text-secondary)] font-medium text-[11px]">{t("home.ready_to_play")}</p>
              </div>
            </div>
          )}

          {/* Quick Play Dock: Create Room + Direct PIN Input Bar */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 pt-3 max-w-2xl mx-auto w-full">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Plus className="w-5 h-5" />}
              onClick={handleCreateRoom}
              className="w-full md:w-auto px-8 shrink-0"
            >
              {t("createRoom")}
            </Button>

            {/* Direct PIN Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleJoinSubmit();
              }}
              className="w-full md:w-auto flex-1 max-w-md"
            >
              <div className="flex items-center rounded-full bg-[var(--surface)] border-2 border-[#E8DCCB] dark:border-[#233A5E] shadow-sm hover:border-[#FF8D1E] focus-within:border-[#FF8D1E] focus-within:ring-2 focus-within:ring-[#FF8D1E]/20 transition-all p-1.5 pl-4 gap-2 h-[52px] sm:h-[54px]">
                <KeyRound className="w-4 h-4 text-[#FF8D1E] dark:text-[#2DD4BF] shrink-0" />
                <input
                  type="text"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  maxLength={6}
                  placeholder={t("home.quick_dock_placeholder")}
                  className="bg-transparent border-none outline-none font-black text-xs sm:text-sm tracking-wider uppercase text-[var(--foreground)] placeholder:text-[var(--text-secondary)] placeholder:normal-case placeholder:tracking-normal w-full min-w-0"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  rightIcon={<Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
                  className="px-4 shrink-0"
                >
                  {t("home.quick_dock_join_btn")}
                </Button>
              </div>
            </form>
          </div>

          {/* Live Cloud Sea Server Stats */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 pt-3 text-xs font-black text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 dark:bg-[#111B2B]/85 border border-[var(--border)] shadow-xs whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
              <span className="text-[var(--foreground)]">{t("home.live_stat_online")}</span>
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 dark:bg-[#111B2B]/85 border border-[var(--border)] shadow-xs whitespace-nowrap">
              <Zap className="w-3.5 h-3.5 text-[#FF8D1E]" />
              <span>{t("home.live_stat_instant")}</span>
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 dark:bg-[#111B2B]/85 border border-[var(--border)] shadow-xs whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>{t("home.live_stat_season")}</span>
            </span>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 2. THREE FLOATING GAME ISLES (MAIN ATTRACTIONS)          */}
        {/* ======================================================== */}
        <section className="w-full max-w-5xl mx-auto mt-14 sm:mt-18 text-left">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF8D1E]/15 dark:bg-[#2DD4BF]/15 text-[#C2410C] dark:text-[#2DD4BF] text-xs font-black mb-2 border border-[#FF8D1E]/30 dark:border-[#2DD4BF]/30">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>{t("home.islands_badge")}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--foreground)] tracking-tight">
                {t("home.games_heading")}
              </h2>
            </div>
            <Badge variant="rank" icon={<Trophy className="w-3.5 h-3.5" />}>
              {t("home.bunny_stars_badge")}
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch">
            {/* Isle 1: Carrot Isle (Caro 15x15) */}
            <div className="relative group h-full max-w-lg mx-auto lg:max-w-none w-full">
              <Card
                interactive
                className="rounded-[32px] border-2 border-[#E8DCCB] dark:border-[#233A5E] bg-white/95 dark:bg-[#121F33]/95 backdrop-blur-md flex flex-col justify-between h-full p-5 sm:p-6 hover:border-[#FF8D1E] dark:hover:border-[#FF9233] hover:shadow-2xl hover:-translate-y-1.5 transition-all"
              >
                {/* Island Artwork Graphic Banner */}
                <div className="space-y-4">
                  <div className="w-full h-40 rounded-2xl bg-gradient-to-br from-[#FFF5EB] to-[#FFE2C2] dark:from-[#251D14] dark:to-[#382312] border-2 border-[#FFD0A1] dark:border-[#52331C] p-3.5 flex flex-col items-center justify-between relative overflow-hidden group-hover:scale-[1.01] transition-transform">
                    {/* Single-line Header Row */}
                    <div className="w-full flex items-center justify-between gap-2 text-[10px] font-black uppercase text-[#B45309] dark:text-[#FCD34D]">
                      <span className="shrink-0 whitespace-nowrap tracking-wider">ISLE 01</span>
                      <span className="bg-white/85 dark:bg-black/45 px-2.5 py-0.5 rounded-full border border-[#FFD0A1] dark:border-[#52331C] shadow-xs whitespace-nowrap truncate tracking-wide">
                        {t("home.element_earth")}
                      </span>
                    </div>

                    {/* Caro Winning 5-in-a-row preview */}
                    <div className="flex items-center gap-1.5 py-1">
                      <span className="w-8 h-8 rounded-xl bg-white/90 border border-[#FED7AA] flex items-center justify-center text-sm shadow-xs">🥕</span>
                      <span className="w-8 h-8 rounded-xl bg-white/90 border border-[#FED7AA] flex items-center justify-center text-sm shadow-xs">🥕</span>
                      <span className="w-8 h-8 rounded-xl bg-[#FF8D1E] text-white flex items-center justify-center text-sm shadow-sm scale-110 font-black">★</span>
                      <span className="w-8 h-8 rounded-xl bg-white/90 border border-[#FED7AA] flex items-center justify-center text-sm shadow-xs">🥕</span>
                      <span className="w-8 h-8 rounded-xl bg-white/90 border border-[#FED7AA] flex items-center justify-center text-sm shadow-xs">🥕</span>
                    </div>

                    <div className="text-[10px] font-black text-[#9A3412] dark:text-[#FDBA74] whitespace-nowrap truncate max-w-full tracking-tight">
                      {t("home.caro_banner_badge")}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-[var(--foreground)] group-hover:text-[#FF8D1E] transition-colors">
                      {t("home.caro_title")}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 font-medium leading-relaxed min-h-[60px]">
                      {t("home.caro_desc")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <span className="text-[12px] font-black px-3 py-1 rounded-full bg-[#FFF6ED] dark:bg-[#1E1710] border border-[#FED7AA] dark:border-[#432C18] text-[#C2410C] dark:text-[#FDBA74] flex items-center gap-1.5 shadow-xs whitespace-nowrap">
                      <Users className="w-3.5 h-3.5 text-[#FF8D1E] shrink-0" /> {t("home.tag_2players")}
                    </span>
                    <span className="text-[12px] font-black px-3 py-1 rounded-full bg-[#FFF6ED] dark:bg-[#1E1710] border border-[#FED7AA] dark:border-[#432C18] text-[#C2410C] dark:text-[#FDBA74] flex items-center gap-1.5 shadow-xs whitespace-nowrap">
                      <Zap className="w-3.5 h-3.5 text-[#FF8D1E] shrink-0" /> {t("home.tag_realtime")}
                    </span>
                  </div>
                </div>

                {/* Action Button: Centered Pebble Capsule */}
                <div className="mt-6 pt-2 flex justify-center">
                  <Button
                    variant="amber"
                    size="md"
                    onClick={handleCreateRoom}
                    rightIcon={<Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
                    className="w-full max-w-[230px]"
                  >
                    {t("home.play_now")}
                  </Button>
                </div>
              </Card>
            </div>

            {/* Isle 2: Berry Isle (Bingo 5x5) */}
            <div className="relative group h-full max-w-lg mx-auto lg:max-w-none w-full">
              <Card
                interactive
                className="rounded-[32px] border-2 border-[#E8DCCB] dark:border-[#233A5E] bg-white/95 dark:bg-[#121F33]/95 backdrop-blur-md flex flex-col justify-between h-full p-5 sm:p-6 hover:border-[#FF5277] dark:hover:border-[#FF6584] hover:shadow-2xl hover:-translate-y-1.5 transition-all"
              >
                <div className="space-y-4">
                  <div className="w-full h-40 rounded-2xl bg-gradient-to-br from-[#FFF0F4] to-[#FFD6E0] dark:from-[#29171E] dark:to-[#381B26] border-2 border-[#FFB8C9] dark:border-[#542537] p-3.5 flex flex-col items-center justify-between relative overflow-hidden group-hover:scale-[1.01] transition-transform">
                    <div className="w-full flex items-center justify-between gap-2 text-[10px] font-black uppercase text-[#E11D48] dark:text-[#FFA3B7]">
                      <span className="shrink-0 whitespace-nowrap tracking-wider">ISLE 02</span>
                      <span className="bg-white/85 dark:bg-black/45 px-2.5 py-0.5 rounded-full border border-[#FFB8C9] dark:border-[#542537] shadow-xs whitespace-nowrap truncate tracking-wide">
                        {t("home.element_rose")}
                      </span>
                    </div>

                    {/* Bingo Card Stamp Preview */}
                    <div className="flex items-center gap-2 py-1">
                      <div className="w-8 h-8 rounded-xl bg-white/90 border border-[#FECDD6] flex items-center justify-center font-black text-xs text-[#E11D48] shadow-xs">
                        12
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-[#FF5277] text-white flex items-center justify-center text-sm shadow-sm scale-110 font-black">
                        🐾
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-white/90 border border-[#FECDD6] flex items-center justify-center font-black text-xs text-[#E11D48] shadow-xs">
                        45
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-[#FF5277] text-white flex items-center justify-center text-sm shadow-sm scale-110 font-black">
                        🐾
                      </div>
                    </div>

                    <div className="text-[10px] font-black text-[#BE123C] dark:text-[#FDA4AF] whitespace-nowrap truncate max-w-full tracking-tight">
                      {t("home.bingo_banner_badge")}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-[var(--foreground)] group-hover:text-[#FF5277] transition-colors">
                      {t("home.bingo_title")}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 font-medium leading-relaxed min-h-[60px]">
                      {t("home.bingo_desc")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <span className="text-[12px] font-black px-3 py-1 rounded-full bg-[#FFF0F4] dark:bg-[#201318] border border-[#FECDD6] dark:border-[#4B1E29] text-[#E11D48] dark:text-[#FDA4AF] flex items-center gap-1.5 shadow-xs whitespace-nowrap">
                      <Users className="w-3.5 h-3.5 text-[#FF5277] shrink-0" /> {t("home.tag_multiplayers")}
                    </span>
                    <span className="text-[12px] font-black px-3 py-1 rounded-full bg-[#FFF0F4] dark:bg-[#201318] border border-[#FECDD6] dark:border-[#4B1E29] text-[#E11D48] dark:text-[#FDA4AF] flex items-center gap-1.5 shadow-xs whitespace-nowrap">
                      <Heart className="w-3.5 h-3.5 text-[#FF5277] shrink-0" /> {t("home.tag_joyful")}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-2 flex justify-center">
                  <Button
                    variant="bow"
                    size="md"
                    onClick={handleCreateRoom}
                    rightIcon={<Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
                    className="w-full max-w-[230px]"
                  >
                    {t("home.play_now")}
                  </Button>
                </div>
              </Card>
            </div>

            {/* Isle 3: Lighthouse Isle (Chat Club) */}
            <div className="relative group h-full max-w-lg mx-auto lg:max-w-none w-full">
              <Card
                interactive
                className="rounded-[32px] border-2 border-[#E8DCCB] dark:border-[#233A5E] bg-white/95 dark:bg-[#121F33]/95 backdrop-blur-md flex flex-col justify-between h-full p-5 sm:p-6 hover:border-[#0EA5E9] dark:hover:border-[#2DD4BF] hover:shadow-2xl hover:-translate-y-1.5 transition-all"
              >
                <div className="space-y-4">
                  <div className="w-full h-40 rounded-2xl bg-gradient-to-br from-[#F0F9FF] to-[#E0F2FE] dark:from-[#0F2233] dark:to-[#17334A] border-2 border-[#BAE6FD] dark:border-[#234C6E] p-3.5 flex flex-col items-center justify-between relative overflow-hidden group-hover:scale-[1.01] transition-transform">
                    <div className="w-full flex items-center justify-between gap-2 text-[10px] font-black uppercase text-[#0284C7] dark:text-[#38BDF8]">
                      <span className="shrink-0 whitespace-nowrap tracking-wider">ISLE 03</span>
                      <span className="bg-white/85 dark:bg-black/45 px-2.5 py-0.5 rounded-full border border-[#BAE6FD] dark:border-[#234C6E] shadow-xs whitespace-nowrap truncate tracking-wide">
                        {t("home.element_spirit")}
                      </span>
                    </div>

                    {/* Chat Bubble Chibi Dialogue Preview */}
                    <div className="space-y-1.5 w-full px-1">
                      <div className="bg-white/90 dark:bg-black/45 px-2.5 py-1 rounded-2xl text-[11px] font-black text-[#0369A1] dark:text-[#7DD3FC] shadow-xs flex items-center gap-1.5 w-fit max-w-full">
                        <span className="shrink-0">🐰</span>
                        <span className="truncate">&ldquo;{t("home.chat_preview_1")}&rdquo;</span>
                      </div>
                      <div className="bg-[#0EA5E9] text-white px-2.5 py-1 rounded-2xl text-[11px] font-black shadow-xs flex items-center gap-1.5 w-fit max-w-full ml-auto">
                        <span className="truncate">&ldquo;{t("home.chat_preview_2")}&rdquo;</span>
                        <span className="shrink-0">🎀</span>
                      </div>
                    </div>

                    <div className="text-[10px] font-black text-[#0284C7] dark:text-[#38BDF8] whitespace-nowrap truncate max-w-full tracking-tight">
                      {t("home.chat_banner_badge")}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-[var(--foreground)] group-hover:text-[#0EA5E9] dark:group-hover:text-[#2DD4BF] transition-colors">
                      {t("home.chat_title")}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 font-medium leading-relaxed min-h-[60px]">
                      {t("home.chat_desc")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <span className="text-[12px] font-black px-3 py-1 rounded-full bg-[#F0F9FF] dark:bg-[#0C1B2A] border border-[#BAE6FD] dark:border-[#1E3A5F] text-[#0284C7] dark:text-[#7DD3FC] flex items-center gap-1.5 shadow-xs whitespace-nowrap">
                      <MessageCircle className="w-3.5 h-3.5 text-[#0EA5E9] shrink-0" /> {t("home.tag_bunny_chat")}
                    </span>
                    <span className="text-[12px] font-black px-3 py-1 rounded-full bg-[#F0F9FF] dark:bg-[#0C1B2A] border border-[#BAE6FD] dark:border-[#1E3A5F] text-[#0284C7] dark:text-[#7DD3FC] flex items-center gap-1.5 shadow-xs whitespace-nowrap">
                      <Zap className="w-3.5 h-3.5 text-[#0EA5E9] shrink-0" /> {t("home.tag_exclusive")}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-2 flex justify-center">
                  <Link href={isAuthenticated ? "/verify-email" : "/login"} className="block w-full max-w-[230px]">
                    <Button
                      variant="mint"
                      fullWidth
                      size="md"
                      rightIcon={<Sparkles className="w-4 h-4 ml-0.5" />}
                    >
                      {isAuthenticated ? t("home.test_verify_flow") : t("home.join_chat_club")}
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 3. BUNNY HALL OF FAME SECTION                            */}
        {/* ======================================================== */}
        <section className="w-full max-w-5xl mx-auto mt-16 sm:mt-24 pt-10 border-t-2 border-[var(--border)] text-center">
          <div className="max-w-2xl mx-auto mb-14 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F59E0B]/15 text-[#D97706] dark:text-[#FCD34D] text-xs font-black border border-[#F59E0B]/30 shadow-xs">
              <Trophy className="w-3.5 h-3.5" />
              <span>{t("home.hall_of_fame_badge")}</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-[var(--foreground)] tracking-tight">
              {t("home.hall_of_fame_heading")}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-medium">
              {t("home.hall_of_fame_sub")}
            </p>
          </div>

          {/* 3 Podium Champion Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end max-w-4xl mx-auto">
            {/* Rank 2: Silver Bunny (Berry Isle) */}
            <div className="p-6 rounded-[28px] bg-white/95 dark:bg-[#111B2B]/95 border-2 border-[#FECDD6] dark:border-[#4B1E29] shadow-lg relative space-y-3 order-2 lg:order-1 max-w-md mx-auto lg:max-w-none w-full hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#F1F5F9] to-[#CBD5E1] border-2 border-white flex items-center justify-center text-2xl mx-auto shadow-md">
                🥈
              </div>
              <div>
                <h4 className="text-lg font-black text-[var(--foreground)]">
                  {t("home.rank_2_name")}
                </h4>
                <p className="text-xs font-black text-[#E11D48] dark:text-[#FFA3B7] mt-0.5">
                  {t("home.rank_2_title")}
                </p>
              </div>
              <div className="pt-2 border-t border-[var(--border)] text-xs font-black text-[var(--text-secondary)]">
                {t("home.rank_2_stat")}
              </div>
            </div>

            {/* Rank 1: Gold Bunny (Carrot Isle - Center, Tallest) */}
            <div className="p-7 rounded-[32px] bg-gradient-to-b from-[#FFFDF5] to-white dark:from-[#261E14] dark:to-[#182333] border-2 border-[#F59E0B] shadow-2xl relative space-y-4 order-1 lg:order-2 max-w-md mx-auto lg:max-w-none w-full lg:scale-105">
              <div className="absolute -top-3.5 inset-x-0 flex justify-center">
                <span className="px-3.5 py-0.5 rounded-full bg-[#F59E0B] text-white text-[11px] font-black uppercase tracking-wider shadow-md flex items-center gap-1 whitespace-nowrap">
                  {t("home.weekly_champion_badge")}
                </span>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FEF08A] to-[#F59E0B] border-2 border-white flex items-center justify-center text-3xl mx-auto shadow-lg">
                🥇
              </div>
              <div>
                <h4 className="text-xl font-black text-[var(--foreground)]">
                  {t("home.rank_1_name")}
                </h4>
                <p className="text-xs font-black text-[#D97706] dark:text-[#FCD34D] mt-0.5">
                  {t("home.rank_1_title")}
                </p>
              </div>
              <div className="pt-2 border-t border-[#F59E0B]/30 text-xs font-black text-[#B45309] dark:text-[#FDE68A]">
                {t("home.rank_1_stat")}
              </div>
            </div>

            {/* Rank 3: Bronze Bunny (Lighthouse Isle) */}
            <div className="p-6 rounded-[28px] bg-white/95 dark:bg-[#111B2B]/95 border-2 border-[#BAE6FD] dark:border-[#1E3A5F] shadow-lg relative space-y-3 order-3 max-w-md mx-auto lg:max-w-none w-full hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FED7AA] to-[#F97316] border-2 border-white flex items-center justify-center text-2xl mx-auto shadow-md">
                🥉
              </div>
              <div>
                <h4 className="text-lg font-black text-[var(--foreground)]">
                  {t("home.rank_3_name")}
                </h4>
                <p className="text-xs font-black text-[#0284C7] dark:text-[#7DD3FC] mt-0.5">
                  {t("home.rank_3_title")}
                </p>
              </div>
              <div className="pt-2 border-t border-[var(--border)] text-xs font-black text-[var(--text-secondary)]">
                {t("home.rank_3_stat")}
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 4. CHIBI STICKER LOUNGE SECTION                          */}
        {/* ======================================================== */}
        <section className="w-full max-w-4xl mx-auto mt-16 sm:mt-24 p-6 sm:p-8 rounded-[36px] bg-gradient-to-r from-[#FFF7ED]/95 via-white/95 to-[#FFF1F2]/95 dark:from-[#111F33]/95 dark:via-[#111B2B]/95 dark:to-[#1F1710]/95 backdrop-blur-md border-2 border-[#E8DCCB] dark:border-[#233A5E] text-center space-y-6 shadow-xl">
          <div className="max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5277]/15 text-[#E11D48] dark:text-[#FFA3B7] text-xs font-black border border-[#FF5277]/30 shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t("home.lounge_badge")}</span>
            </div>
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-[var(--foreground)] tracking-tight">
              {t("home.lounge_heading")}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-medium">
              {t("home.lounge_sub")}
            </p>
          </div>

          {/* Interactive Chibi Stickers Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-3xl mx-auto">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#132338] border-2 border-[#E8DCCB] dark:border-[#233A5E] shadow-sm hover:scale-105 hover:border-[#FF8D1E] transition-all cursor-pointer group">
              <span className="text-4xl block mb-1.5 group-hover:animate-bounce">🏆</span>
              <p className="text-[11px] font-black text-[var(--foreground)] leading-snug">
                {t("home.sticker_1_caption")}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#132338] border-2 border-[#E8DCCB] dark:border-[#233A5E] shadow-sm hover:scale-105 hover:border-[#F59E0B] transition-all cursor-pointer group">
              <span className="text-4xl block mb-1.5 group-hover:animate-bounce">🤔</span>
              <p className="text-[11px] font-black text-[var(--foreground)] leading-snug">
                {t("home.sticker_2_caption")}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#132338] border-2 border-[#E8DCCB] dark:border-[#233A5E] shadow-sm hover:scale-105 hover:border-[#FF5277] transition-all cursor-pointer group">
              <span className="text-4xl block mb-1.5 group-hover:animate-bounce">💖</span>
              <p className="text-[11px] font-black text-[var(--foreground)] leading-snug">
                {t("home.sticker_3_caption")}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#132338] border-2 border-[#E8DCCB] dark:border-[#233A5E] shadow-sm hover:scale-105 hover:border-[#D97706] transition-all cursor-pointer group">
              <span className="text-4xl block mb-1.5 group-hover:animate-bounce">☕</span>
              <p className="text-[11px] font-black text-[var(--foreground)] leading-snug">
                {t("home.sticker_4_caption")}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#132338] border-2 border-[#E8DCCB] dark:border-[#233A5E] shadow-sm hover:scale-105 hover:border-[#0EA5E9] transition-all cursor-pointer group col-span-2 sm:col-span-1">
              <span className="text-4xl block mb-1.5 group-hover:animate-bounce">🎉</span>
              <p className="text-[11px] font-black text-[var(--foreground)] leading-snug">
                {t("home.sticker_5_caption")}
              </p>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-center">
            <Button
              variant="primary"
              size="md"
              onClick={handleCreateRoom}
              rightIcon={<Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
            >
              {t("home.play_now")}
            </Button>
          </div>
        </section>
      </main>

      {/* Strict Authentication Required Dialog */}
      <Dialog
        isOpen={isRequireAuthDialogOpen}
        onClose={() => setIsRequireAuthDialogOpen(false)}
        type="warning"
        title={t("auth.require_auth_title")}
        message={t("auth.require_auth_message")}
        confirmText={t("auth.require_auth_btn")}
        cancelText={t("dialogCancel")}
        onConfirm={() => {
          setIsRequireAuthDialogOpen(false);
          router.push("/login?returnUrl=/");
        }}
      />

      {/* Footer */}
      <footer className="border-t-2 border-[var(--border)] bg-white/85 dark:bg-[#111B2B]/85 backdrop-blur-md py-8 text-center text-xs text-[var(--text-secondary)] font-medium mt-16 relative z-10">
        <div className="container mx-auto px-4 space-y-2">
          <div className="flex items-center justify-center gap-2 text-sm font-black text-[var(--foreground)]">
            <span>🐰</span>
            <span>{t("home.footer_tagline")}</span>
          </div>
          <p>{t("home.footer_desc")}</p>
        </div>
      </footer>
    </div>
  );
}
