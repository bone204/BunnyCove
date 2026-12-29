"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Volume2, VolumeX } from "lucide-react";
import type { CaroGameState, CaroPlayerSlot } from "../../../domain/entities/caro.entity";
import type { Player } from "../../../domain/entities/room.entity";
import type { FloatingSticker } from "../../../infrastructure/rtk/slices/roomSlice";
import { CaroDefaults } from "../../../infrastructure/constants/game.constants";
import { useI18n } from "../../../infrastructure/locales/useI18n";
import { Avatar } from "../common/Avatar";
import { CaroPiece } from "./CaroPiece";
import { BunnyStickerArt } from "../chat/BunnyStickerArt";

interface PlayerCardProps {
  slot: CaroPlayerSlot;
  roomPlayer?: Player;
  isActive: boolean;
  isSelf: boolean;
  wins: number;
  sticker?: FloatingSticker;
  align: "left" | "right";
}

function PlayerCard({ slot, roomPlayer, isActive, isSelf, wins, sticker, align }: PlayerCardProps) {
  const { t } = useI18n();
  const isBot = slot.playerId === CaroDefaults.botPlayerId;
  const accent = slot.symbol === "X" ? "border-carrot/50 bg-carrot-chip" : "border-bow/50 bg-bow-chip";
  const avatarSrc = slot.avatarId?.startsWith("http") ? slot.avatarId : null;

  return (
    <div
      className={`relative flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl border px-2.5 py-2 sm:px-3.5 sm:py-2.5 transition-all duration-300 ${accent} ${
        align === "right" ? "flex-row-reverse text-right" : ""
      } ${isActive ? "animate-turn-glow scale-[1.02] border-honey" : "opacity-90"}`}
    >
      <div className="relative shrink-0">
        {isBot ? (
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-primary-soft text-lg sm:h-12 sm:w-12 sm:text-2xl">
            🐰
          </span>
        ) : (
          <Avatar src={avatarSrc} name={slot.name} size="md" isOnline={roomPlayer?.isConnected} />
        )}
        <span className="absolute -bottom-1.5 -right-1.5 h-6 w-6 rounded-full border border-border bg-surface-elevated p-0.5 sm:h-7 sm:w-7">
          <CaroPiece symbol={slot.symbol} />
        </span>
      </div>

      <div className="min-w-0">
        <p className="truncate text-xs font-black text-foreground sm:text-sm">
          {slot.name}
          {isSelf && <span className="ml-1 text-[10px] font-extrabold text-primary-text">({t("room.you")})</span>}
        </p>
        <p className="truncate text-[10px] font-bold text-textSecondary sm:text-xs">
          {slot.symbol === "X" ? t("caro.carrot_label") : t("caro.bow_label")} • {t("caro.wins", { count: wins })}
        </p>
      </div>

      <AnimatePresence>
        {sticker && (
          <motion.div
            key={sticker.key}
            initial={{ scale: 0, y: 10, rotate: -12, opacity: 0 }}
            animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.4, y: -14, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 15 }}
            className={`pointer-events-none absolute -top-10 z-30 h-16 w-16 rounded-3xl border border-border bg-surface-elevated p-1 card-shadow ${
              align === "right" ? "right-2" : "left-2"
            }`}
          >
            <BunnyStickerArt stickerId={sticker.stickerId} className="h-full w-full" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface PlayerMatchBarProps {
  game: CaroGameState;
  roomPlayers: Player[];
  selfPlayerId: string | null;
  scores: Record<string, number>;
  remainingSec: number;
  ratio: number;
  isBotThinking: boolean;
  isSoundMuted: boolean;
  floatingStickers: FloatingSticker[];
  onToggleSound: () => void;
}

export function PlayerMatchBar({
  game,
  roomPlayers,
  selfPlayerId,
  scores,
  remainingSec,
  ratio,
  isBotThinking,
  isSoundMuted,
  floatingStickers,
  onToggleSound,
}: PlayerMatchBarProps) {
  const { t } = useI18n();
  const [first, second] = game.players;
  const playing = game.status === "PLAYING";
  const isLow = remainingSec <= CaroDefaults.lowTimeThresholdSec;
  const isCritical = remainingSec <= CaroDefaults.tickWarningSec;
  const barTone = isCritical ? "bg-error" : isLow ? "bg-honey" : "bg-success";
  const currentName = game.players.find((p) => p.playerId === game.currentTurnPlayerId)?.name ?? "";
  const isMine = game.currentTurnPlayerId === selfPlayerId;

  const stickerFor = (playerId: string) => floatingStickers.find((s) => s.senderId === playerId);

  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-stretch gap-2 sm:gap-3">
        <PlayerCard
          slot={first}
          roomPlayer={roomPlayers.find((p) => p.id === first.playerId)}
          isActive={playing && game.currentTurnPlayerId === first.playerId}
          isSelf={first.playerId === selfPlayerId}
          wins={scores[first.playerId] ?? 0}
          sticker={stickerFor(first.playerId)}
          align="left"
        />
        <div className="flex shrink-0 flex-col items-center justify-center gap-0.5 px-0.5 sm:px-2">
          <span className="rounded-full bg-honey-surface px-2.5 py-0.5 text-[10px] font-black text-honey-text sm:text-xs">
            {t("caro.round", { round: game.roundNumber })}
          </span>
          <span className="text-lg font-black tabular-nums text-foreground sm:text-2xl">
            {playing ? t("caro.seconds", { seconds: Math.ceil(remainingSec) }) : "—"}
          </span>
        </div>
        <PlayerCard
          slot={second}
          roomPlayer={roomPlayers.find((p) => p.id === second.playerId)}
          isActive={playing && game.currentTurnPlayerId === second.playerId}
          isSelf={second.playerId === selfPlayerId}
          wins={scores[second.playerId] ?? 0}
          sticker={stickerFor(second.playerId)}
          align="right"
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full border border-border bg-surface-subtle recessed-well">
          <div
            className={`h-full rounded-full transition-[width,background-color] duration-200 ease-linear ${barTone}`}
            style={{ width: `${playing ? Math.round(ratio * 100) : 0}%` }}
          />
        </div>
        <p className="min-w-0 shrink truncate text-xs font-extrabold text-textSecondary sm:text-sm">
          {playing
            ? isBotThinking
              ? t("caro.bot_thinking")
              : isMine
                ? t("caro.your_turn")
                : t("caro.opponent_turn", { name: currentName })
            : t("caro.move_count", { count: game.moveCount })}
        </p>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={isSoundMuted ? t("caro.sound_on") : t("caro.sound_off")}
          title={isSoundMuted ? t("caro.sound_on") : t("caro.sound_off")}
          className="flex h-9 w-9 shrink-0 cursor-pointer select-none items-center justify-center rounded-full border border-border bg-surface-elevated text-foreground transition-transform active:scale-90"
        >
          {isSoundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
