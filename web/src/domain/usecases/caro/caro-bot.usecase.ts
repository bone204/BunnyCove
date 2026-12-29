import type { CaroBoard, CaroCoordinate, CaroSymbol } from "../../entities/caro.entity";
import { isInsideBoard } from "./caro-rules";

const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

/**
 * Pattern weights indexed by [contiguous stones][open ends].
 * Tuned for a friendly but not trivial practice opponent.
 */
const PATTERN_SCORES: Record<number, Record<number, number>> = {
  5: { 0: 1_000_000, 1: 1_000_000, 2: 1_000_000 },
  4: { 0: 0, 1: 12_000, 2: 120_000 },
  3: { 0: 0, 1: 1_200, 2: 9_000 },
  2: { 0: 0, 1: 140, 2: 800 },
  1: { 0: 0, 1: 12, 2: 40 },
};

function scoreDirection(
  board: CaroBoard,
  row: number,
  col: number,
  dRow: number,
  dCol: number,
  symbol: CaroSymbol
): number {
  let count = 1;
  let openEnds = 0;

  let r = row + dRow;
  let c = col + dCol;
  while (isInsideBoard(board, r, c) && board[r][c] === symbol) {
    count += 1;
    r += dRow;
    c += dCol;
  }
  if (isInsideBoard(board, r, c) && board[r][c] === null) openEnds += 1;

  r = row - dRow;
  c = col - dCol;
  while (isInsideBoard(board, r, c) && board[r][c] === symbol) {
    count += 1;
    r -= dRow;
    c -= dCol;
  }
  if (isInsideBoard(board, r, c) && board[r][c] === null) openEnds += 1;

  const capped = Math.min(count, 5);
  return PATTERN_SCORES[capped]?.[openEnds] ?? 0;
}

function scoreCell(board: CaroBoard, row: number, col: number, symbol: CaroSymbol): number {
  return DIRECTIONS.reduce(
    (total, [dRow, dCol]) => total + scoreDirection(board, row, col, dRow, dCol, symbol),
    0
  );
}

function hasNeighbor(board: CaroBoard, row: number, col: number, radius: number): boolean {
  for (let dr = -radius; dr <= radius; dr += 1) {
    for (let dc = -radius; dc <= radius; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (isInsideBoard(board, r, c) && board[r][c] !== null) return true;
    }
  }
  return false;
}

/**
 * Heuristic Bunny Bot: weighs attacking its own lines against blocking the opponent,
 * with a sprinkle of randomness so practice games feel natural.
 */
export function pickBunnyBotMove(board: CaroBoard, botSymbol: CaroSymbol): CaroCoordinate {
  const size = board.length;
  const center = Math.floor(size / 2);
  const opponentSymbol: CaroSymbol = botSymbol === "X" ? "O" : "X";

  const isEmptyBoard = board.every((row) => row.every((cell) => cell === null));
  if (isEmptyBoard) return { row: center, col: center };

  let bestScore = -1;
  let bestMoves: CaroCoordinate[] = [];

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (board[row][col] !== null || !hasNeighbor(board, row, col, 2)) continue;

      const attack = scoreCell(board, row, col, botSymbol);
      const defense = scoreCell(board, row, col, opponentSymbol);
      const centerBias = (size - (Math.abs(row - center) + Math.abs(col - center))) * 0.5;
      const score = attack * 1.08 + defense + centerBias + Math.random() * 6;

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [{ row, col }];
      } else if (score === bestScore) {
        bestMoves.push({ row, col });
      }
    }
  }

  if (bestMoves.length === 0) {
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (board[row][col] === null) return { row, col };
      }
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}
