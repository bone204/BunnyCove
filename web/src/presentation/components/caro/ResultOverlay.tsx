"use client";

import React, { useMemo } from "react";
import { motion } from "motion/react";
import { RotateCcw, Eye } from "lucide-react";
import type { CaroGameState } from "../../../domain/entities/caro.entity";
import { CaroDefaults } from "../../../infrastructure/constants/game.constants";
import { useI18n } from "../../../infrastructure/locales/useI18n";
import { Button } from "../common/Button";
import { BunnyStickerArt } from "../chat/BunnyStickerArt";

const CONFETTI_TONES = ["bg-carrot", "bg-bow", "bg-honey", "bg-skyIsle", "bg-success"];

function ConfettiShower() {
  const pieces = useMemo(
    () =>
      Array.from({ length: CaroDefaults.confettiPieceCount }, (_, index) => ({
        left: ((index * 37) % 100) + (index % 3),
        delay: (index % 12) * 0.08,
        duration: 1.9 + (index % 5) * 0.25,
        drift: ((index % 7) - 3) * 18,
        spin: 200 + (index % 4) * 120,
        tone: CONFETTI_TONES[index % CONFETTI_TONES.length],
        round: index % 2 === 0,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26px]" aria-hidden="true">
      {pieces.map((piece, index) => (
        <motion.span
          key={index}
          className={`absolute top-0 h-2.5 w-2.5 ${piece.tone} ${piece.round ? "rounded-full" : "rounded-[3px]"}`}
          style={{ left: `${Math.min(piece.left, 98)}%` }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: 760, x: piece.drift, opacity: [1, 1, 0], rotate: piece.spin }}
          transition={{ duration: piece.duration, delay: piece.delay, ease: "easeIn", repeat: Infinity, repeatDelay: 0.8 }}
        />
      ))}
    </div>
  );
}

interface ResultOverlayProps {
  game: CaroGameState;
  selfPlayerId: string | null;
  canStartNext: boolean;
  startLabel: string;
  onStartNext: () => void;
  onDismiss: () => void;
}

export function ResultOverlay({ game, selfPlayerId, canStartNext, startLabel, onStartNext, onDismiss }: ResultOverlayProps) {
  const { t } = useI18n();
  const isDraw = game.winnerId === null;
  const iWon = game.winnerId === selfPlayerId;
  const winnerName = game.players.find((p) => p.playerId === game.winnerId)?.name ?? "";
  const bySurrender = game.finishReason === "SURRENDER";

  const title = isDraw ? t("caro.result_draw_title") : iWon ? t("caro.result_win_title") : t("caro.result_lose_title");
  const description = isDraw
    ? t("caro.result_draw_desc")
    : bySurrender
      ? iWon
        ? t("caro.result_surrender_win", { name: game.players.find((p) => p.playerId !== game.winnerId)?.name ?? "" })
        : t("caro.result_surrender_lose")
      : iWon
        ? t("caro.result_win_desc")
        : t("caro.result_lose_desc", { name: winnerName });

  const stickerId = isDraw ? "bunny_playful" : iWon ? "bunny_cheer" : "bunny_crying";

  return (
    <motion.div
      className="absolute inset-0 z-40 flex items-center justify-center rounded-[26px] bg-backdrop/45 p-4 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.9, duration: 0.3 }}
    >
      {iWon && <ConfettiShower />}
      <motion.div
        initial={{ scale: 0.5, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 16, delay: 0.95 }}
        className="relative w-full max-w-xs rounded-[24px] border border-border bg-surface-elevated p-5 text-center card-shadow"
      >
        <BunnyStickerArt stickerId={stickerId} className="mx-auto -mt-14 h-24 w-24 drop-shadow-md" />
        <h3 className="mt-2 text-xl font-black text-foreground">{title}</h3>
        <p className="mt-1 text-sm font-semibold text-textSecondary">{description}</p>
        <div className="mt-4 flex flex-col gap-2">
          {canStartNext && (
            <Button variant="amber" fullWidth leftIcon={<RotateCcw className="h-4 w-4" />} onClick={onStartNext}>
              {startLabel}
            </Button>
          )}
          <Button variant="ghost" size="sm" fullWidth leftIcon={<Eye className="h-4 w-4" />} onClick={onDismiss}>
            {t("caro.result_close")}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
