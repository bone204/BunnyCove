import { Injectable } from '@nestjs/common';
import {
  IGameEngine,
  GameActionResult,
} from '../interfaces/game-engine.interface.js';
import { Player } from '../../room/interfaces/room.interface.js';
import { ResponseCodes } from '../../../common/constants/response-codes.js';

export type CaroSymbol = 'X' | 'O';
export type CaroCellValue = CaroSymbol | null;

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

export interface CaroGameState {
  gameType: 'caro';
  boardSize: number;
  winLength: number;
  board: CaroCellValue[][];
  players: CaroPlayerSlot[];
  currentTurnPlayerId: string;
  currentSymbol: CaroSymbol;
  turnDurationSec: number;
  turnStartedAt: number;
  moveCount: number;
  lastMove: CaroMoveRecord | null;
  moveHistory: CaroMoveRecord[];
  status: 'PLAYING' | 'FINISHED';
  winnerId: string | null;
  winningSymbol: CaroSymbol | null;
  winningLine: CaroCoordinate[];
  finishReason: 'FIVE_IN_A_ROW' | 'DRAW' | 'SURRENDER' | null;
  roundNumber: number;
}

export interface CaroInitConfig {
  starterIndex?: number;
  turnDurationSec?: number;
  roundNumber?: number;
}

const CARO_BOARD_SIZE = 15;
const CARO_WIN_LENGTH = 5;
const DEFAULT_TURN_DURATION_SEC = 30;

const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

@Injectable()
export class CaroGameEngine implements IGameEngine<CaroGameState> {
  readonly gameType = 'caro';
  readonly name = 'Carrot Isle Caro 15x15';
  readonly description = 'Tactical 15x15 Gomoku duel with 30-second turns';
  readonly minPlayers = 2;
  readonly maxPlayers = 2;

  initGame(players: Player[], config?: CaroInitConfig): CaroGameState {
    const roundNumber = Math.max(1, Number(config?.roundNumber) || 1);
    const turnDurationSec = Math.min(
      120,
      Math.max(10, Number(config?.turnDurationSec) || DEFAULT_TURN_DURATION_SEC),
    );
    const starterIndex =
      typeof config?.starterIndex === 'number'
        ? Math.abs(config.starterIndex) % 2
        : (roundNumber - 1) % 2;

    const firstPlayer = players[starterIndex] ?? players[0];
    const secondPlayer = players[starterIndex === 0 ? 1 : 0] ?? players[1];

    const slots: CaroPlayerSlot[] = [
      {
        playerId: firstPlayer.id,
        name: firstPlayer.name,
        avatarId: firstPlayer.avatarId,
        symbol: 'X',
        seatIndex: 0,
      },
      {
        playerId: secondPlayer.id,
        name: secondPlayer.name,
        avatarId: secondPlayer.avatarId,
        symbol: 'O',
        seatIndex: 1,
      },
    ];

    const board: CaroCellValue[][] = Array.from({ length: CARO_BOARD_SIZE }, () =>
      Array.from({ length: CARO_BOARD_SIZE }, () => null),
    );

    return {
      gameType: 'caro',
      boardSize: CARO_BOARD_SIZE,
      winLength: CARO_WIN_LENGTH,
      board,
      players: slots,
      currentTurnPlayerId: firstPlayer.id,
      currentSymbol: 'X',
      turnDurationSec,
      turnStartedAt: Date.now(),
      moveCount: 0,
      lastMove: null,
      moveHistory: [],
      status: 'PLAYING',
      winnerId: null,
      winningSymbol: null,
      winningLine: [],
      finishReason: null,
      roundNumber,
    };
  }

  handleAction(
    state: CaroGameState,
    player: Player,
    actionType: string,
    payload: any,
  ): GameActionResult<CaroGameState> {
    if (state.status !== 'PLAYING') {
      return {
        success: false,
        code: ResponseCodes.GAME_NOT_STARTED,
        error: 'Current Caro round has already finished',
      };
    }

    const normalizedAction = String(actionType || '').toUpperCase();

    if (normalizedAction === 'SURRENDER') {
      return this.handleSurrender(state, player);
    }

    if (normalizedAction === 'TIMEOUT_TURN') {
      return this.handleTurnTimeout(state, player);
    }

    if (normalizedAction === 'PLACE_STONE') {
      return this.handlePlaceStone(state, player, payload);
    }

    return {
      success: false,
      code: ResponseCodes.INVALID_MOVE,
      error: `Unsupported Caro action: ${actionType}`,
    };
  }

  private handlePlaceStone(
    state: CaroGameState,
    player: Player,
    payload: { row?: number; col?: number },
  ): GameActionResult<CaroGameState> {
    if (state.currentTurnPlayerId !== player.id) {
      return {
        success: false,
        code: ResponseCodes.NOT_YOUR_TURN,
        error: 'It is not your turn',
      };
    }

    const playerSlot = state.players.find((p) => p.playerId === player.id);
    if (!playerSlot) {
      return {
        success: false,
        code: ResponseCodes.FORBIDDEN,
        error: 'Player is not seated in this match',
      };
    }

    const row = Number(payload?.row);
    const col = Number(payload?.col);

    if (
      !Number.isInteger(row) ||
      !Number.isInteger(col) ||
      row < 0 ||
      row >= state.boardSize ||
      col < 0 ||
      col >= state.boardSize
    ) {
      return {
        success: false,
        code: ResponseCodes.INVALID_MOVE,
        error: 'Coordinates are outside the 15x15 board',
      };
    }

    if (state.board[row][col] !== null) {
      return {
        success: false,
        code: ResponseCodes.INVALID_MOVE,
        error: 'Target cell is already occupied',
      };
    }

    const nextBoard = state.board.map((boardRow, rIdx) =>
      rIdx === row
        ? boardRow.map((cell, cIdx) => (cIdx === col ? playerSlot.symbol : cell))
        : boardRow,
    );

    const nextMoveCount = state.moveCount + 1;
    const moveRecord: CaroMoveRecord = {
      row,
      col,
      symbol: playerSlot.symbol,
      playerId: player.id,
      moveNumber: nextMoveCount,
      timestamp: Date.now(),
    };

    const winningLine = this.detectWinningLine(
      nextBoard,
      row,
      col,
      playerSlot.symbol,
    );

    if (winningLine.length >= state.winLength) {
      const finishedState: CaroGameState = {
        ...state,
        board: nextBoard,
        moveCount: nextMoveCount,
        lastMove: moveRecord,
        moveHistory: [...state.moveHistory, moveRecord],
        status: 'FINISHED',
        winnerId: player.id,
        winningSymbol: playerSlot.symbol,
        winningLine,
        finishReason: 'FIVE_IN_A_ROW',
      };

      return {
        success: true,
        code: ResponseCodes.CARO_WIN,
        state: finishedState,
        isGameOver: true,
        winnerId: player.id,
        winningDetails: {
          winningLine,
          winningSymbol: playerSlot.symbol,
          reason: 'FIVE_IN_A_ROW',
        },
      };
    }

    const totalCells = state.boardSize * state.boardSize;
    if (nextMoveCount >= totalCells) {
      const drawState: CaroGameState = {
        ...state,
        board: nextBoard,
        moveCount: nextMoveCount,
        lastMove: moveRecord,
        moveHistory: [...state.moveHistory, moveRecord],
        status: 'FINISHED',
        winnerId: null,
        winningSymbol: null,
        winningLine: [],
        finishReason: 'DRAW',
      };

      return {
        success: true,
        code: ResponseCodes.CARO_DRAW,
        state: drawState,
        isGameOver: true,
        winnerId: null,
        winningDetails: {
          winningLine: [],
          winningSymbol: null,
          reason: 'DRAW',
        },
      };
    }

    const opponentSlot =
      state.players.find((p) => p.playerId !== player.id) ?? playerSlot;

    const updatedState: CaroGameState = {
      ...state,
      board: nextBoard,
      moveCount: nextMoveCount,
      lastMove: moveRecord,
      moveHistory: [...state.moveHistory, moveRecord],
      currentTurnPlayerId: opponentSlot.playerId,
      currentSymbol: opponentSlot.symbol,
      turnStartedAt: Date.now(),
    };

    return {
      success: true,
      code: ResponseCodes.CARO_MOVE_SUCCESS,
      state: updatedState,
      nextTurnPlayerId: opponentSlot.playerId,
      isGameOver: false,
    };
  }

  private handleSurrender(
    state: CaroGameState,
    player: Player,
  ): GameActionResult<CaroGameState> {
    const opponent = state.players.find((p) => p.playerId !== player.id);
    if (!opponent) {
      return {
        success: false,
        code: ResponseCodes.INVALID_MOVE,
        error: 'Opponent not found',
      };
    }

    const surrenderedState: CaroGameState = {
      ...state,
      status: 'FINISHED',
      winnerId: opponent.playerId,
      winningSymbol: opponent.symbol,
      winningLine: [],
      finishReason: 'SURRENDER',
    };

    return {
      success: true,
      code: ResponseCodes.CARO_WIN,
      state: surrenderedState,
      isGameOver: true,
      winnerId: opponent.playerId,
      winningDetails: {
        winningLine: [],
        winningSymbol: opponent.symbol,
        reason: 'SURRENDER',
      },
    };
  }

  private handleTurnTimeout(
    state: CaroGameState,
    player: Player,
  ): GameActionResult<CaroGameState> {
    const elapsedMs = Date.now() - state.turnStartedAt;
    if (elapsedMs < (state.turnDurationSec - 1) * 1000) {
      return {
        success: false,
        code: ResponseCodes.INVALID_MOVE,
        error: 'Turn timer has not expired yet',
      };
    }

    const nextSlot =
      state.players.find((p) => p.playerId !== state.currentTurnPlayerId) ??
      state.players.find((p) => p.playerId === player.id);

    if (!nextSlot) {
      return {
        success: false,
        code: ResponseCodes.INVALID_MOVE,
        error: 'Unable to pass turn',
      };
    }

    const passedState: CaroGameState = {
      ...state,
      currentTurnPlayerId: nextSlot.playerId,
      currentSymbol: nextSlot.symbol,
      turnStartedAt: Date.now(),
    };

    return {
      success: true,
      code: ResponseCodes.CARO_MOVE_SUCCESS,
      state: passedState,
      nextTurnPlayerId: nextSlot.playerId,
      isGameOver: false,
    };
  }

  private detectWinningLine(
    board: CaroCellValue[][],
    originRow: number,
    originCol: number,
    symbol: CaroSymbol,
  ): CaroCoordinate[] {
    const size = board.length;

    for (const [dRow, dCol] of DIRECTIONS) {
      const backward: CaroCoordinate[] = [];
      let r = originRow - dRow;
      let c = originCol - dCol;
      while (r >= 0 && r < size && c >= 0 && c < size && board[r][c] === symbol) {
        backward.unshift({ row: r, col: c });
        r -= dRow;
        c -= dCol;
      }

      const forward: CaroCoordinate[] = [];
      r = originRow + dRow;
      c = originCol + dCol;
      while (r >= 0 && r < size && c >= 0 && c < size && board[r][c] === symbol) {
        forward.push({ row: r, col: c });
        r += dRow;
        c += dCol;
      }

      const fullLine = [...backward, { row: originRow, col: originCol }, ...forward];
      if (fullLine.length >= CARO_WIN_LENGTH) {
        return fullLine;
      }
    }

    return [];
  }

  serializeState(state: CaroGameState): CaroGameState {
    return state;
  }
}
