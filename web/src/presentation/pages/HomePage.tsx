"use client";

import React, { useState } from "react";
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
import { Footer } from "../components/layout/Footer";
import { Button, Card, Badge, Avatar, Dialog, useToast, CloudSeaBackground } from "../components/common";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useAppSelector } from "../../infrastructure/rtk/store";
import { roomRepository } from "../../infrastructure/repositories/socket-room.repository";
import { RealtimeRequestError } from "../../domain/repositories/room.repository";
import { CaroDefaults, RoomCodeRules } from "../../infrastructure/constants/game.constants";
import { ResponseCodes } from "../../infrastructure/constants/response-codes";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";

export function HomePage() {
  const router = useRouter();
  const { t } = useI18n();
  const { showToast } = useToast();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [isRequireAuthDialogOpen, setIsRequireAuthDialogOpen] = useState(false);
  const { getLocalizedError } = useLocalizedError();
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [isRoomBusy, setIsRoomBusy] = useState(false);

  const reportRoomError = (error: unknown) => {
    const code = error instanceof RealtimeRequestError ? error.code : ResponseCodes.SERVER_ERROR;
    showToast(getLocalizedError(code), "error");
  };

  const handleCreateRoom = async () => {
    if (!isAuthenticated || !user) {
      setIsRequireAuthDialogOpen(true);
      return;
    }
    if (isRoomBusy) return;
    setIsRoomBusy(true);
    showToast(t("toasts.creating_room"), "info");
    try {
      const room = await roomRepository.createRoom({
        playerName: user.displayName,
        avatarId: user.avatarUrl ?? undefined,
        maxPlayers: CaroDefaults.maxPlayers,
      });
      router.push(`/room/${encodeURIComponent(room.code)}`);
    } catch (error) {
      reportRoomError(error);
    } finally {
      setIsRoomBusy(false);
    }
  };

  const handleJoinSubmit = () => {
    const code = roomCodeInput.trim().toUpperCase();
    if (!code) {
      showToast(t("validation.room_code_required"), "error");
      return;
    }
    if (code.length < RoomCodeRules.minLength || !RoomCodeRules.pattern.test(code)) {
      showToast(t("validation.room_code_length"), "error");
      return;
    }

    if (!isAuthenticated) {
      setIsRequireAuthDialogOpen(true);
      return;
    }

    showToast(t("toasts.connecting_room", { code }), "success");
    router.push(`/room/${encodeURIComponent(code)}`);
  };

  const stickerItems = [
    { emoji: "🏆", caption: t("home.sticker_1_caption"), tilt: "hover:-rotate-2" },
    { emoji: "🤔", caption: t("home.sticker_2_caption"), tilt: "hover:rotate-2" },
    { emoji: "💖", caption: t("home.sticker_3_caption"), tilt: "hover:-rotate-1" },
    { emoji: "☕", caption: t("home.sticker_4_caption"), tilt: "hover:rotate-1" },
    { emoji: "🎉", caption: t("home.sticker_5_caption"), tilt: "hover:-rotate-2", span: "col-span-2 sm:col-span-1" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground select-none font-sans relative overflow-x-hidden">
      {/* Dynamic Multi-layered Cloud Sea Ambient Background */}
      <CloudSeaBackground />

      {/* Floating Island Header with Smart Hide on Scroll Down */}
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center container mx-auto px-4 sm:px-6 py-4 sm:py-8 z-10">
        {/* ======================================================== */}
        {/* 1. HERO SECTION & MAIN COVE FLOATING ISLAND              */}
        {/* ======================================================== */}
        <section id="hero-top" className="max-w-4xl mx-auto text-center space-y-6 pt-2 sm:pt-4 scroll-mt-24">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-surface-elevated/90 backdrop-blur-md text-primary-text text-xs sm:text-sm font-extrabold card-shadow hover:-translate-y-0.5 transition-transform cursor-pointer">
            <span className="text-base leading-none">☁️</span>
            <span>{t("home.hero_badge")}</span>
          </div>

          {/* Master Heading */}
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black text-foreground leading-tight tracking-tight">
              {t("home.hero_title_line1")}
            </h1>
            <p className="text-2xl sm:text-4xl lg:text-[48px] font-black leading-tight tracking-tight">
              <span className="bg-gradient-to-r from-primary via-honey to-bow bg-clip-text text-transparent">
                {t("home.hero_title_line2")}
              </span>{" "}
              <span className="inline-block">✨</span>
            </p>
          </div>

          {/* Subtitle / Description */}
          <p className="text-sm sm:text-base lg:text-lg text-textSecondary max-w-xl mx-auto font-medium leading-relaxed">
            {t("home.hero_description")}
          </p>

          {/* User Welcome Pill if Logged In */}
          {isAuthenticated && user && (
            <div className="inline-flex items-center gap-3 p-2 pr-5 rounded-full bg-surface-elevated/95 backdrop-blur-md border border-border card-shadow">
              <Avatar src={user.avatarUrl} name={user.displayName} size="sm" isOnline={true} />
              <div className="text-left text-xs">
                <p className="font-black text-foreground">{user.displayName}</p>
                <p className="text-textSecondary font-medium text-[11px]">{t("home.ready_to_play")}</p>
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
              <div className="flex items-center rounded-full bg-surface-elevated border border-border card-shadow hover:border-border-strong focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all p-1.5 pl-4 gap-2 h-[52px] sm:h-[54px]">
                <KeyRound className="w-4 h-4 text-primary shrink-0" />
                <input
                  type="text"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  maxLength={RoomCodeRules.maxLength}
                  placeholder={t("home.quick_dock_placeholder")}
                  className="bg-transparent border-none outline-none font-extrabold text-xs sm:text-sm tracking-wider uppercase text-foreground placeholder:text-textSecondary placeholder:normal-case placeholder:tracking-normal w-full min-w-0"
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
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 pt-3 text-xs font-bold text-textSecondary">
            <span className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/85 border border-border/80 whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-foreground">{t("home.live_stat_online")}</span>
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface/85 border border-border/80 whitespace-nowrap">
              <Zap className="w-3.5 h-3.5 text-carrot" />
              <span>{t("home.live_stat_instant")}</span>
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface/85 border border-border/80 whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5 text-honey" />
              <span>{t("home.live_stat_season")}</span>
            </span>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 2. THREE FLOATING GAME ISLES (NATURAL ELEVATED CARDS)    */}
        {/* ======================================================== */}
        <section id="game-isles" className="w-full max-w-5xl mx-auto mt-14 sm:mt-18 text-left scroll-mt-24">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-primary-text text-xs font-extrabold mb-2">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>{t("home.islands_badge")}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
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
                className="rounded-[28px] bg-surface/95 backdrop-blur-md flex flex-col justify-between h-full p-5 sm:p-6"
              >
                <div className="space-y-4">
                  {/* Soft Gradient Artwork Tray (Crisp Hairline, Zero Neon) */}
                  <div className="w-full h-40 rounded-2xl bg-gradient-to-br from-carrot-surface to-carrot-surfaceTo border border-carrot/20 recessed-well p-3.5 flex flex-col items-center justify-between relative overflow-hidden">
                    <div className="w-full flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase text-carrot-text">
                      <span className="shrink-0 whitespace-nowrap tracking-wider">ISLE 01</span>
                      <span className="bg-surface-elevated/90 border border-carrot/15 px-2.5 py-0.5 rounded-full whitespace-nowrap truncate tracking-wide">
                        {t("home.element_earth")}
                      </span>
                    </div>

                    {/* Caro Winning 5-in-a-row preview */}
                    <div className="flex items-center gap-1.5 py-1">
                      <span className="w-8 h-8 rounded-xl bg-tile flex items-center justify-center text-sm shadow-sm">🥕</span>
                      <span className="w-8 h-8 rounded-xl bg-tile flex items-center justify-center text-sm shadow-sm">🥕</span>
                      <span className="w-8 h-8 rounded-xl bg-carrot text-carrot-foreground flex items-center justify-center text-sm shadow-md scale-110 font-black">★</span>
                      <span className="w-8 h-8 rounded-xl bg-tile flex items-center justify-center text-sm shadow-sm">🥕</span>
                      <span className="w-8 h-8 rounded-xl bg-tile flex items-center justify-center text-sm shadow-sm">🥕</span>
                    </div>

                    <div className="text-[10px] font-extrabold text-carrot-text whitespace-nowrap truncate max-w-full tracking-tight">
                      {t("home.caro_banner_badge")}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-foreground group-hover:text-carrot transition-colors">
                      {t("home.caro_title")}
                    </h3>
                    <p className="text-xs sm:text-sm text-textSecondary mt-1.5 font-medium leading-relaxed min-h-[60px]">
                      {t("home.caro_desc")}
                    </p>
                  </div>

                  {/* Clean Tinted Metadata Chips */}
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-carrot-chip border border-carrot/20 text-carrot-text flex items-center gap-1.5 whitespace-nowrap">
                      <Users className="w-3.5 h-3.5 text-carrot shrink-0" /> {t("home.tag_2players")}
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-carrot-chip border border-carrot/20 text-carrot-text flex items-center gap-1.5 whitespace-nowrap">
                      <Zap className="w-3.5 h-3.5 text-carrot shrink-0" /> {t("home.tag_realtime")}
                    </span>
                  </div>
                </div>

                {/* Action Button */}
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
                className="rounded-[28px] bg-surface/95 backdrop-blur-md flex flex-col justify-between h-full p-5 sm:p-6"
              >
                <div className="space-y-4">
                  <div className="w-full h-40 rounded-2xl bg-gradient-to-br from-bow-surface to-bow-surfaceTo border border-bow/20 recessed-well p-3.5 flex flex-col items-center justify-between relative overflow-hidden">
                    <div className="w-full flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase text-bow-text">
                      <span className="shrink-0 whitespace-nowrap tracking-wider">ISLE 02</span>
                      <span className="bg-surface-elevated/90 border border-bow/15 px-2.5 py-0.5 rounded-full whitespace-nowrap truncate tracking-wide">
                        {t("home.element_rose")}
                      </span>
                    </div>

                    {/* Bingo Card Stamp Preview */}
                    <div className="flex items-center gap-2 py-1">
                      <div className="w-8 h-8 rounded-xl bg-tile flex items-center justify-center font-black text-xs text-bow shadow-sm">
                        12
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-bow text-bow-foreground flex items-center justify-center text-sm shadow-md scale-110 font-black">
                        🐾
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-tile flex items-center justify-center font-black text-xs text-bow shadow-sm">
                        45
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-bow text-bow-foreground flex items-center justify-center text-sm shadow-md scale-110 font-black">
                        🐾
                      </div>
                    </div>

                    <div className="text-[10px] font-extrabold text-bow-text whitespace-nowrap truncate max-w-full tracking-tight">
                      {t("home.bingo_banner_badge")}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-foreground group-hover:text-bow transition-colors">
                      {t("home.bingo_title")}
                    </h3>
                    <p className="text-xs sm:text-sm text-textSecondary mt-1.5 font-medium leading-relaxed min-h-[60px]">
                      {t("home.bingo_desc")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-bow-chip border border-bow/20 text-bow-text flex items-center gap-1.5 whitespace-nowrap">
                      <Users className="w-3.5 h-3.5 text-bow shrink-0" /> {t("home.tag_multiplayers")}
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-bow-chip border border-bow/20 text-bow-text flex items-center gap-1.5 whitespace-nowrap">
                      <Heart className="w-3.5 h-3.5 text-bow shrink-0" /> {t("home.tag_joyful")}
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
                className="rounded-[28px] bg-surface/95 backdrop-blur-md flex flex-col justify-between h-full p-5 sm:p-6"
              >
                <div className="space-y-4">
                  <div className="w-full h-40 rounded-2xl bg-gradient-to-br from-skyIsle-surface to-skyIsle-surfaceTo border border-skyIsle/20 recessed-well p-3.5 flex flex-col items-center justify-between relative overflow-hidden">
                    <div className="w-full flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase text-skyIsle-text">
                      <span className="shrink-0 whitespace-nowrap tracking-wider">ISLE 03</span>
                      <span className="bg-surface-elevated/90 border border-skyIsle/15 px-2.5 py-0.5 rounded-full whitespace-nowrap truncate tracking-wide">
                        {t("home.element_spirit")}
                      </span>
                    </div>

                    {/* Chat Bubble Chibi Dialogue Preview */}
                    <div className="space-y-1.5 w-full px-1">
                      <div className="bg-surface-elevated/95 border border-border/60 px-2.5 py-1 rounded-2xl text-[11px] font-bold text-skyIsle-text shadow-sm flex items-center gap-1.5 w-fit max-w-full">
                        <span className="shrink-0">🐰</span>
                        <span className="truncate">&ldquo;{t("home.chat_preview_1")}&rdquo;</span>
                      </div>
                      <div className="bg-chatBubble text-chatBubble-foreground px-2.5 py-1 rounded-2xl text-[11px] font-extrabold shadow-sm flex items-center gap-1.5 w-fit max-w-full ml-auto">
                        <span className="truncate">&ldquo;{t("home.chat_preview_2")}&rdquo;</span>
                        <span className="shrink-0">🎀</span>
                      </div>
                    </div>

                    <div className="text-[10px] font-extrabold text-skyIsle-text whitespace-nowrap truncate max-w-full tracking-tight">
                      {t("home.chat_banner_badge")}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-foreground group-hover:text-skyIsle transition-colors">
                      {t("home.chat_title")}
                    </h3>
                    <p className="text-xs sm:text-sm text-textSecondary mt-1.5 font-medium leading-relaxed min-h-[60px]">
                      {t("home.chat_desc")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-skyIsle-chip border border-skyIsle/20 text-skyIsle-text flex items-center gap-1.5 whitespace-nowrap">
                      <MessageCircle className="w-3.5 h-3.5 text-skyIsle shrink-0" /> {t("home.tag_bunny_chat")}
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-skyIsle-chip border border-skyIsle/20 text-skyIsle-text flex items-center gap-1.5 whitespace-nowrap">
                      <Zap className="w-3.5 h-3.5 text-skyIsle shrink-0" /> {t("home.tag_exclusive")}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-2 flex justify-center">
                  <Button
                    variant="mint"
                    fullWidth
                    size="md"
                    onClick={handleCreateRoom}
                    rightIcon={<Sparkles className="w-4 h-4 ml-0.5" />}
                    className="max-w-[230px]"
                  >
                    {t("home.join_chat_club")}
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 3. BUNNY HALL OF FAME SECTION                            */}
        {/* ======================================================== */}
        <section id="hall-of-fame" className="w-full max-w-5xl mx-auto mt-16 sm:mt-24 pt-10 border-t border-border text-center scroll-mt-24">
          <div className="max-w-2xl mx-auto mb-14 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-honey-surface text-honey-text text-xs font-extrabold">
              <Trophy className="w-3.5 h-3.5" />
              <span>{t("home.hall_of_fame_badge")}</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              {t("home.hall_of_fame_heading")}
            </h3>
            <p className="text-xs sm:text-sm text-textSecondary font-medium">
              {t("home.hall_of_fame_sub")}
            </p>
          </div>

          {/* 3 Podium Champion Cards (Separated by Elevation, Zero Neon Borders) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end max-w-4xl mx-auto">
            {/* Rank 2: Silver Bunny */}
            <div className="p-6 rounded-[24px] bg-surface border border-border card-shadow relative space-y-3 order-2 lg:order-1 max-w-md mx-auto lg:max-w-none w-full hover:-translate-y-1 hover:card-shadow-hover transition-all">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-medal-silverFrom to-medal-silverTo flex items-center justify-center text-2xl mx-auto shadow-md">
                🥈
              </div>
              <div>
                <h4 className="text-lg font-black text-foreground">
                  {t("home.rank_2_name")}
                </h4>
                <p className="text-xs font-bold text-bow-text mt-0.5">
                  {t("home.rank_2_title")}
                </p>
              </div>
              <div className="pt-2.5 border-t border-border/70 text-xs font-bold text-textSecondary">
                {t("home.rank_2_stat")}
              </div>
            </div>

            {/* Rank 1: Gold Bunny (Elevated Surface with Soft Warm Lantern Top Glow) */}
            <div className="p-7 rounded-[28px] podium-champion-surface border border-honey/35 card-shadow-hover relative space-y-4 order-1 lg:order-2 max-w-md mx-auto lg:max-w-none w-full lg:-translate-y-2">
              <div className="absolute -top-3.5 inset-x-0 flex justify-center">
                <span className="px-3.5 py-1 rounded-full bg-honey text-honey-foreground text-[11px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1 whitespace-nowrap">
                  {t("home.weekly_champion_badge")}
                </span>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-medal-goldFrom to-medal-goldTo flex items-center justify-center text-3xl mx-auto shadow-md">
                🥇
              </div>
              <div>
                <h4 className="text-xl font-black text-foreground">
                  {t("home.rank_1_name")}
                </h4>
                <p className="text-xs font-bold text-honey-text mt-0.5">
                  {t("home.rank_1_title")}
                </p>
              </div>
              <div className="pt-2.5 border-t border-border/70 text-xs font-bold text-honey-text">
                {t("home.rank_1_stat")}
              </div>
            </div>

            {/* Rank 3: Bronze Bunny */}
            <div className="p-6 rounded-[24px] bg-surface border border-border card-shadow relative space-y-3 order-3 max-w-md mx-auto lg:max-w-none w-full hover:-translate-y-1 hover:card-shadow-hover transition-all">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-medal-bronzeFrom to-medal-bronzeTo flex items-center justify-center text-2xl mx-auto shadow-md">
                🥉
              </div>
              <div>
                <h4 className="text-lg font-black text-foreground">
                  {t("home.rank_3_name")}
                </h4>
                <p className="text-xs font-bold text-skyIsle-text mt-0.5">
                  {t("home.rank_3_title")}
                </p>
              </div>
              <div className="pt-2.5 border-t border-border/70 text-xs font-bold text-textSecondary">
                {t("home.rank_3_stat")}
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 4. CHIBI STICKER LOUNGE SECTION (UNIFIED WARM SURFACE)   */}
        {/* ======================================================== */}
        <section id="sticker-lounge" className="w-full max-w-4xl mx-auto mt-16 sm:mt-24 p-6 sm:p-9 rounded-[32px] bg-surface border border-border card-shadow text-center space-y-6 scroll-mt-24">
          <div className="max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-bow-surface text-bow-text text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t("home.lounge_badge")}</span>
            </div>
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-foreground tracking-tight">
              {t("home.lounge_heading")}
            </h3>
            <p className="text-xs sm:text-sm text-textSecondary font-medium">
              {t("home.lounge_sub")}
            </p>
          </div>

          {/* Interactive Chibi Stickers Tray (Recessed Carved Coasters) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-3xl mx-auto">
            {stickerItems.map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl bg-surface-subtle border border-border/80 recessed-well hover:bg-surface-elevated hover:border-border-strong hover:-translate-y-1 hover:shadow-md transition-all duration-200 cursor-pointer group ${item.tilt} ${item.span || ""}`}
              >
                <span className="text-4xl block mb-2 transition-transform duration-200 group-hover:scale-110">
                  {item.emoji}
                </span>
                <p className="text-xs font-extrabold text-foreground leading-snug">
                  {item.caption}
                </p>
              </div>
            ))}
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

      {/* Editorial Monumental Footer with Interactive Spotlight Wordmark */}
      <Footer onCreateRoom={handleCreateRoom} />
    </div>
  );
}
