"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Copy, DoorOpen, Flag, MessageCircle, Play, RotateCw, Users } from "lucide-react";
import { Header } from "../components/layout/Header";
import { Button, Badge, Dialog, useToast, CloudSeaBackground } from "../components/common";
import { CaroBoard } from "../components/caro/CaroBoard";
import { PlayerMatchBar } from "../components/caro/PlayerMatchBar";
import { ResultOverlay } from "../components/caro/ResultOverlay";
import { RoomChatPanel } from "../components/chat/RoomChatPanel";
import { BunnyStickerArt } from "../components/chat/BunnyStickerArt";
import { useAuthGuard } from "../hooks/useAuthGuard";
import { useCaroRoom } from "../hooks/useCaroRoom";
import { useRoomChat } from "../hooks/useRoomChat";
import { useTurnClock } from "../hooks/useTurnClock";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";
import { useAppSelector } from "../../infrastructure/rtk/store";
import { soundEngine } from "../../infrastructure/audio/sound-engine";
import { CaroDefaults } from "../../infrastructure/constants/game.constants";

interface CaroRoomPageProps {
  roomCode: string;
}

export function CaroRoomPage({ roomCode }: CaroRoomPageProps) {
  const router = useRouter();
  const { t } = useI18n();
  const { getLocalizedError } = useLocalizedError();
  const { showToast } = useToast();
  const { user } = useAppSelector((state) => state.auth);
  useAuthGuard();

  const caro = useCaroRoom(roomCode);
  const { game, room, status } = caro;
  const joined = status === "joined";
  const chat = useRoomChat(roomCode, joined);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const [isSurrenderOpen, setIsSurrenderOpen] = useState(false);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setIsMuted(soundEngine.isMuted());
    return soundEngine.onMutedChange(setIsMuted);
  }, []);

  useEffect(() => {
    if (isChatOpen) setSeenCount(chat.messages.length);
  }, [isChatOpen, chat.messages.length]);
  const unreadCount = isChatOpen ? 0 : Math.max(0, chat.messages.length - seenCount);

  const isPlaying = game?.status === "PLAYING";
  const { remainingSec, ratio } = useTurnClock({
    startedAt: caro.turnClockStartedAt,
    durationSec: game?.turnDurationSec ?? CaroDefaults.turnDurationSec,
    active: Boolean(isPlaying),
    onExpire: caro.handleTurnExpired,
  });

  const wholeSec = Math.ceil(remainingSec);
  useEffect(() => {
    if (isPlaying && caro.isMyTurn && wholeSec > 0 && wholeSec <= CaroDefaults.tickWarningSec) {
      soundEngine.playTick();
    }
  }, [wholeSec, isPlaying, caro.isMyTurn]);

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      showToast(t("codeCopied"), "success");
    } catch {
      // Clipboard may be unavailable in insecure contexts.
    }
  }, [roomCode, showToast, t]);

  const handleLeave = async () => {
    setIsLeaveOpen(false);
    await caro.leave();
    router.push("/");
  };

  if (status === "error") {
    return (
      <div className="relative flex min-h-screen select-none flex-col items-center justify-center gap-4 bg-background px-4 text-center text-foreground">
        <CloudSeaBackground />
        <div className="relative z-10 flex flex-col items-center gap-3 rounded-[28px] border border-border bg-surface-elevated p-8 card-shadow">
          <BunnyStickerArt stickerId="bunny_crying" className="h-24 w-24" />
          <h1 className="text-xl font-black">{t("room.error_title")}</h1>
          <p className="max-w-xs text-sm font-semibold text-textSecondary">{getLocalizedError(caro.errorCode ?? undefined)}</p>
          <Button variant="amber" onClick={() => router.push("/")}>
            {t("room.back_home")}
          </Button>
        </div>
      </div>
    );
  }

  if (!caro.isAuthenticated || !joined || !room || !game) {
    return (
      <div className="relative flex min-h-screen select-none flex-col items-center justify-center gap-3 bg-background text-foreground">
        <CloudSeaBackground />
        <div className="relative z-10 flex flex-col items-center gap-2">
          <BunnyStickerArt stickerId="bunny_sleepy" className="h-24 w-24" />
          <p className="text-sm font-extrabold text-textSecondary">{t("room.loading")}</p>
        </div>
      </div>
    );
  }

  const resultKey = `${game.roundNumber}-${game.moveCount}-${game.finishReason}-${caro.mode}`;
  const showResult = game.status === "FINISHED" && dismissedKey !== resultKey;
  const canStartNext = caro.mode === "PRACTICE" || caro.isHost;
  const startLabel = caro.mode === "ONLINE" ? t("caro.rematch") : t("caro.new_practice");
  const startNext = caro.mode === "ONLINE" ? caro.startOnlineRound : caro.startNextPractice;
  const canPlay = caro.isMyTurn && !caro.isBotTurn;
  const showVerifyBanner = Boolean(user) && !user?.isEmailVerified;

  return (
    <div className="relative flex min-h-screen select-none flex-col overflow-x-clip bg-background font-sans text-foreground">
      <CloudSeaBackground />
      <Header />

      <main className="relative z-10 mx-auto w-full max-w-[1180px] flex-1 px-3 pb-24 pt-2 sm:px-6 sm:pt-3 lg:pb-8">
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
          {/* ===== Game column ===== */}
          <section className="mx-auto w-full max-w-[720px] min-w-0 space-y-3.5 lg:mx-0 lg:max-w-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex cursor-pointer select-none items-center gap-2 rounded-full border border-border bg-surface-elevated px-3.5 py-1.5 text-xs font-black text-foreground transition-transform active:scale-95"
                >
                  <span className="text-textSecondary">{t("room.code_label")}</span>
                  <span className="tracking-wider text-primary-text">{room.code}</span>
                  <Copy className="h-3.5 w-3.5 text-textSecondary" />
                </button>
                <Badge variant={caro.mode === "ONLINE" ? "ready" : "neutral"}>
                  {caro.mode === "ONLINE" ? t("caro.mode_online") : t("caro.mode_practice")}
                </Badge>
                <span className="flex items-center gap-1 text-xs font-bold text-textSecondary">
                  <Users className="h-3.5 w-3.5" />
                  {t("room.players_count", { count: caro.playerCount, max: room.maxPlayers })}
                </span>
              </div>
              <Button size="sm" variant="secondary" leftIcon={<DoorOpen className="h-4 w-4" />} onClick={() => setIsLeaveOpen(true)}>
                {t("room.leave")}
              </Button>
            </div>

            {/* Lobby banner while no real match is running */}
            <AnimatePresence>
              {caro.mode === "PRACTICE" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center gap-3 rounded-[22px] border border-border bg-surface-elevated p-3.5 card-shadow sm:flex-row"
                >
                  <BunnyStickerArt stickerId={caro.playerCount >= 2 ? "bunny_cheer" : "bunny_playful"} className="h-14 w-14 shrink-0" />
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <p className="text-sm font-black text-foreground">
                      {caro.playerCount < 2
                        ? t("room.invite_title")
                        : caro.isHost
                          ? t("room.host_ready_title")
                          : t("room.guest_wait_title")}
                    </p>
                    <p className="text-xs font-semibold text-textSecondary">
                      {caro.playerCount < 2
                        ? t("room.invite_desc", { code: room.code })
                        : caro.isHost
                          ? t("room.host_ready_desc")
                          : t("room.guest_wait_desc")}
                    </p>
                  </div>
                  {caro.playerCount >= 2 && caro.isHost && (
                    <Button variant="amber" size="md" rightIcon={<Play className="h-3.5 w-3.5 fill-current" />} onClick={caro.startOnlineRound}>
                      {t("room.start_match")}
                    </Button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <PlayerMatchBar
              game={game}
              roomPlayers={room.players}
              selfPlayerId={caro.selfPlayerId}
              scores={caro.scores}
              remainingSec={remainingSec}
              ratio={ratio}
              isBotThinking={caro.isBotTurn}
              isSoundMuted={isMuted}
              floatingStickers={chat.floatingStickers}
              onToggleSound={() => soundEngine.setMuted(!isMuted)}
            />

            <CaroBoard game={game} canPlay={canPlay} onPlace={caro.placeStone}>
              <AnimatePresence>
                {showResult && (
                  <ResultOverlay
                    key={resultKey}
                    game={game}
                    selfPlayerId={caro.selfPlayerId}
                    canStartNext={canStartNext}
                    startLabel={startLabel}
                    onStartNext={startNext}
                    onDismiss={() => setDismissedKey(resultKey)}
                  />
                )}
              </AnimatePresence>
            </CaroBoard>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {isPlaying && (
                <Button variant="danger" size="sm" leftIcon={<Flag className="h-4 w-4" />} onClick={() => setIsSurrenderOpen(true)}>
                  {t("caro.surrender")}
                </Button>
              )}
              {game.status === "FINISHED" && canStartNext && (
                <Button variant="amber" size="sm" leftIcon={<RotateCw className="h-4 w-4" />} onClick={startNext}>
                  {startLabel}
                </Button>
              )}
              {game.status === "FINISHED" && !canStartNext && (
                <p className="text-xs font-bold text-textSecondary">{t("caro.waiting_rematch")}</p>
              )}
            </div>
          </section>

          {/* ===== Chat column (docked on desktop, bottom sheet on mobile) ===== */}
          <aside
            className={`fixed inset-x-0 bottom-0 z-[55] h-[78dvh] px-2 pb-2 transition-transform duration-300 ease-out lg:sticky lg:z-10 lg:min-h-[420px] lg:max-h-[820px] lg:translate-y-0 lg:px-0 lg:pb-0 ${
              showVerifyBanner
                ? "lg:top-32 lg:h-[calc(100dvh-9.5rem)]"
                : "lg:top-24 lg:h-[calc(100dvh-7.5rem)]"
            } ${
              isChatOpen ? "translate-y-0" : "pointer-events-none translate-y-[110%] lg:pointer-events-auto"
            }`}
          >
            <RoomChatPanel
              messages={chat.messages}
              selfId={chat.selfId}
              memberCount={caro.playerCount}
              onClose={() => setIsChatOpen(false)}
              onSendText={chat.sendText}
              onSendSticker={chat.sendSticker}
              onEdit={chat.editMessage}
              onRecall={chat.recallMessage}
            />
          </aside>
        </div>
      </main>

      {/* Mobile chat launcher with unread badge */}
      {!isChatOpen && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => setIsChatOpen(true)}
          aria-label={t("chat.open_chat")}
          title={t("chat.open_chat")}
          className="fixed bottom-5 right-5 z-[54] flex h-14 w-14 cursor-pointer select-none items-center justify-center rounded-full bg-chatBubble text-chatBubble-foreground card-shadow lg:hidden"
        >
          <MessageCircle className="h-6 w-6" />
          {unreadCount > 0 && (
            <motion.span
              key={unreadCount}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 12 }}
              className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-bow px-1.5 text-[11px] font-black text-bow-foreground"
            >
              {unreadCount}
            </motion.span>
          )}
        </motion.button>
      )}

      <Dialog
        isOpen={isLeaveOpen}
        onClose={() => setIsLeaveOpen(false)}
        type="confirm"
        title={t("room.leave_confirm_title")}
        message={t("room.leave_confirm_message")}
        confirmText={t("room.leave")}
        cancelText={t("dialogCancel")}
        onConfirm={handleLeave}
      />
      <Dialog
        isOpen={isSurrenderOpen}
        onClose={() => setIsSurrenderOpen(false)}
        type="confirm"
        title={t("caro.surrender_confirm_title")}
        message={t("caro.surrender_confirm_message")}
        confirmText={t("caro.surrender_confirm_btn")}
        cancelText={t("dialogCancel")}
        onConfirm={() => {
          setIsSurrenderOpen(false);
          caro.surrender();
        }}
      />
    </div>
  );
}
