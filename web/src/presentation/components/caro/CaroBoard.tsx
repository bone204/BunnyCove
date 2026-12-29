"use client";

import React, { memo, useCallback, useMemo } from "react";
import { motion } from "motion/react";
import type { CaroCellValue, CaroGameState, CaroSymbol } from "../../../domain/entities/caro.entity";
import { CaroDefaults } from "../../../infrastructure/constants/game.constants";
import { useI18n } from "../../../infrastructure/locales/useI18n";
import { CaroPiece } from "./CaroPiece";
import { PlacementBurst } from "./PlacementBurst";

interface CaroCellProps {
  row: number;
  col: number;
  value: CaroCellValue;
  isLastMove: boolean;
  isWinning: boolean;
  winningOrder: number;
  isStarPoint: boolean;
  canPlay: boolean;
  ghostSymbol: CaroSymbol;
  ariaLabel: string;
  onPlace: (row: number, col: number) => void;
}

const CaroCell = memo(function CaroCell({
  row,
  col,
  value,
  isLastMove,
  isWinning,
  winningOrder,
  isStarPoint,
  canPlay,
  ghostSymbol,
  ariaLabel,
  onPlace,
}: CaroCellProps) {
  const interactive = canPlay && value === null;

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={!interactive}
      onClick={() => onPlace(row, col)}
      className={`group relative flex items-center justify-center select-none border-[0.5px] border-board-line/45 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary/60 ${
        interactive ? "cursor-pointer hover:bg-honey/20 active:bg-honey/30" : "cursor-default"
      } ${isLastMove ? "bg-honey/15" : ""} ${isWinning ? "bg-honey/25" : ""}`}
    >
      {value === null && isStarPoint && (
        <span className="absolute h-[16%] w-[16%] rounded-full bg-board-line/60" />
      )}

      {interactive && (
        <span className="pointer-events-none absolute inset-[10%] hidden group-hover:block animate-ghost-breathe">
          <CaroPiece symbol={ghostSymbol} />
        </span>
      )}

      {value !== null && (
        <motion.span
          className="absolute inset-[9%] z-10"
          animate={isWinning ? { scale: [1, 1.22, 1], y: [0, -3, 0] } : undefined}
          transition={
            isWinning
              ? { duration: 0.7, repeat: Infinity, repeatDelay: 0.5, delay: winningOrder * 0.1, ease: "easeInOut" }
              : undefined
          }
        >
          <CaroPiece symbol={value} animateDrop={isLastMove} />
        </motion.span>
      )}

      {isLastMove && value !== null && (
        <>
          <span className="pointer-events-none absolute inset-[3%] z-0 rounded-lg ring-2 ring-honey animate-turn-glow" />
          <PlacementBurst symbol={value} />
        </>
      )}
    </button>
  );
});

interface CaroBoardProps {
  game: CaroGameState;
  canPlay: boolean;
  onPlace: (row: number, col: number) => void;
  children?: React.ReactNode;
}

export function CaroBoard({ game, canPlay, onPlace, children }: CaroBoardProps) {
  const { t } = useI18n();
  const size = game.boardSize;
  const isPlaying = game.status === "PLAYING";

  const winningIndex = useMemo(() => {
    const map = new Map<string, number>();
    game.winningLine.forEach((cell, order) => map.set(`${cell.row}:${cell.col}`, order));
    return map;
  }, [game.winningLine]);

  const stableOnPlace = useCallback((row: number, col: number) => onPlace(row, col), [onPlace]);

  const winLineGeometry = useMemo(() => {
    if (game.winningLine.length < 2) return null;
    const first = game.winningLine[0];
    const last = game.winningLine[game.winningLine.length - 1];
    return { x1: first.col + 0.5, y1: first.row + 0.5, x2: last.col + 0.5, y2: last.row + 0.5 };
  }, [game.winningLine]);

  return (
    <div
      role="grid"
      aria-label={t("caro.board_label")}
      className="relative mx-auto aspect-square w-full max-w-[680px] rounded-[26px] border-2 border-board-frame caro-board-surface p-2 sm:p-3"
    >
      <div className="relative h-full w-full overflow-hidden rounded-2xl border border-board-line/60">
        <div
          className="grid h-full w-full"
          style={{
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
          }}
        >
          {game.board.map((boardRow, row) =>
            boardRow.map((value, col) => {
              const key = `${row}:${col}`;
              const winOrder = winningIndex.get(key);
              return (
                <CaroCell
                  key={key}
                  row={row}
                  col={col}
                  value={value}
                  isLastMove={game.lastMove?.row === row && game.lastMove?.col === col}
                  isWinning={winOrder !== undefined}
                  winningOrder={winOrder ?? 0}
                  isStarPoint={
                    CaroDefaults.starPoints.includes(row) && CaroDefaults.starPoints.includes(col)
                  }
                  canPlay={canPlay && isPlaying}
                  ghostSymbol={game.currentSymbol}
                  ariaLabel={t("caro.cell_label", { row: row + 1, col: col + 1 })}
                  onPlace={stableOnPlace}
                />
              );
            })
          )}
        </div>

        {winLineGeometry && (
          <svg
            viewBox={`0 0 ${size} ${size}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-30 h-full w-full"
            aria-hidden="true"
          >
            <motion.line
              {...winLineGeometry}
              className="stroke-honey"
              strokeWidth={0.5}
              strokeLinecap="round"
              opacity={0.35}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
            />
            <motion.line
              {...winLineGeometry}
              className="stroke-honey"
              strokeWidth={0.2}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
            />
          </svg>
        )}
      </div>

      {children}
    </div>
  );
}
