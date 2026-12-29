export type CaroSymbol = "X" | "O";
export type CaroCellValue = CaroSymbol | null;
export type CaroBoard = CaroCellValue[][];

export interface CaroCoordinate {
  row: number;
  col: number;
}

export interface CaroPlayerSlot {
  playerId: string;
  name: string;
  avatarId?: string;
  symbol: CaroSymbol;
  seatIndex: number;
}

export interface CaroMoveRecord {
  row: number;
  col: number;
  symbol: CaroSymbol;
  playerId: string;
  moveNumber: number;
  timestamp: number;
}

export type CaroGameStatus = "PLAYING" | "FINISHED";
export type CaroFinishReason = "FIVE_IN_A_ROW" | "DRAW" | "SURRENDER" | null;

export interface CaroGameState {
  gameType: "caro";
  boardSize: number;
  winLength: number;
  board: CaroBoard;
  players: CaroPlayerSlot[];
  currentTurnPlayerId: string;
  currentSymbol: CaroSymbol;
  turnDurationSec: number;
  turnStartedAt: number;
  moveCount: number;
  lastMove: CaroMoveRecord | null;
  moveHistory: CaroMoveRecord[];
  status: CaroGameStatus;
  winnerId: string | null;
  winningSymbol: CaroSymbol | null;
  winningLine: CaroCoordinate[];
  finishReason: CaroFinishReason;
  roundNumber: number;
}

/**
 * PRACTICE: local match against the Bunny Bot (works while waiting alone in a room).
 * ONLINE: server-authoritative match between two authenticated players.
 */
export type CaroMatchMode = "PRACTICE" | "ONLINE";

export const CARO_ACTIONS = {
  placeStone: "PLACE_STONE",
  surrender: "SURRENDER",
  timeoutTurn: "TIMEOUT_TURN",
} as const;
