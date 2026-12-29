import type {
  CaroBoard,
  CaroCoordinate,
  CaroGameState,
  CaroPlayerSlot,
  CaroSymbol,
} from "../../entities/caro.entity";

const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

export function createEmptyBoard(size: number): CaroBoard {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => null));
}

export function isInsideBoard(board: CaroBoard, row: number, col: number): boolean {
  return row >= 0 && col >= 0 && row < board.length && col < board.length;
}

/**
 * Returns the full contiguous line through (row, col) when it reaches winLength, otherwise [].
 */
export function findWinningLine(
  board: CaroBoard,
  row: number,
  col: number,
  symbol: CaroSymbol,
  winLength: number
): CaroCoordinate[] {
  for (const [dRow, dCol] of DIRECTIONS) {
    const line: CaroCoordinate[] = [{ row, col }];

    let r = row - dRow;
    let c = col - dCol;
    while (isInsideBoard(board, r, c) && board[r][c] === symbol) {
      line.unshift({ row: r, col: c });
      r -= dRow;
      c -= dCol;
    }

    r = row + dRow;
    c = col + dCol;
    while (isInsideBoard(board, r, c) && board[r][c] === symbol) {
      line.push({ row: r, col: c });
      r += dRow;
      c += dCol;
    }

    if (line.length >= winLength) return line;
  }
  return [];
}

export interface CreatePracticeGameParams {
  boardSize: number;
  winLength: number;
  turnDurationSec: number;
  human: Omit<CaroPlayerSlot, "symbol" | "seatIndex">;
  bot: Omit<CaroPlayerSlot, "symbol" | "seatIndex">;
  roundNumber: number;
}

/**
 * Builds a local practice match. Starter alternates by round so both X and O are experienced.
 */
export function createPracticeGame(params: CreatePracticeGameParams): CaroGameState {
  const humanStarts = params.roundNumber % 2 === 1;
  const first = humanStarts ? params.human : params.bot;
  const second = humanStarts ? params.bot : params.human;

  return {
    gameType: "caro",
    boardSize: params.boardSize,
    winLength: params.winLength,
    board: createEmptyBoard(params.boardSize),
    players: [
      { ...first, symbol: "X", seatIndex: 0 },
      { ...second, symbol: "O", seatIndex: 1 },
    ],
    currentTurnPlayerId: first.playerId,
    currentSymbol: "X",
    turnDurationSec: params.turnDurationSec,
    turnStartedAt: Date.now(),
    moveCount: 0,
    lastMove: null,
    moveHistory: [],
    status: "PLAYING",
    winnerId: null,
    winningSymbol: null,
    winningLine: [],
    finishReason: null,
    roundNumber: params.roundNumber,
  };
}

/**
 * Pure reducer applying a move to a local practice game. Returns null when the move is illegal.
 */
export function applyPracticeMove(
  state: CaroGameState,
  playerId: string,
  row: number,
  col: number
): CaroGameState | null {
  if (state.status !== "PLAYING") return null;
  if (state.currentTurnPlayerId !== playerId) return null;
  if (!isInsideBoard(state.board, row, col) || state.board[row][col] !== null) return null;

  const slot = state.players.find((p) => p.playerId === playerId);
  if (!slot) return null;

  const board = state.board.map((boardRow, rIdx) =>
    rIdx === row ? boardRow.map((cell, cIdx) => (cIdx === col ? slot.symbol : cell)) : boardRow
  );
  const moveCount = state.moveCount + 1;
  const move = {
    row,
    col,
    symbol: slot.symbol,
    playerId,
    moveNumber: moveCount,
    timestamp: Date.now(),
  };
  const winningLine = findWinningLine(board, row, col, slot.symbol, state.winLength);
  const base = {
    ...state,
    board,
    moveCount,
    lastMove: move,
    moveHistory: [...state.moveHistory, move],
  };

  if (winningLine.length >= state.winLength) {
    return {
      ...base,
      status: "FINISHED",
      winnerId: playerId,
      winningSymbol: slot.symbol,
      winningLine,
      finishReason: "FIVE_IN_A_ROW",
    };
  }

  if (moveCount >= state.boardSize * state.boardSize) {
    return { ...base, status: "FINISHED", winnerId: null, finishReason: "DRAW" };
  }

  const opponent = state.players.find((p) => p.playerId !== playerId) ?? slot;
  return {
    ...base,
    currentTurnPlayerId: opponent.playerId,
    currentSymbol: opponent.symbol,
    turnStartedAt: Date.now(),
  };
}

export function passPracticeTurn(state: CaroGameState): CaroGameState {
  const next = state.players.find((p) => p.playerId !== state.currentTurnPlayerId);
  if (!next || state.status !== "PLAYING") return state;
  return {
    ...state,
    currentTurnPlayerId: next.playerId,
    currentSymbol: next.symbol,
    turnStartedAt: Date.now(),
  };
}

export function surrenderPracticeGame(state: CaroGameState, playerId: string): CaroGameState {
  const opponent = state.players.find((p) => p.playerId !== playerId);
  if (!opponent || state.status !== "PLAYING") return state;
  return {
    ...state,
    status: "FINISHED",
    winnerId: opponent.playerId,
    winningSymbol: opponent.symbol,
    winningLine: [],
    finishReason: "SURRENDER",
  };
}
