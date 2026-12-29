import type { Room } from "../entities/room.entity";
import type { CaroGameState } from "../entities/caro.entity";

export interface CreateRoomParams {
  playerName: string;
  avatarId?: string;
  maxPlayers?: number;
}

export interface JoinRoomParams {
  roomCode: string;
  playerName: string;
  avatarId?: string;
}

export interface StartGameParams {
  gameType: string;
  config?: Record<string, unknown>;
}

export interface GameActionParams {
  actionType: string;
  payload?: Record<string, unknown>;
}

export interface GameOverEvent {
  winnerId: string | null;
  winningDetails?: {
    winningLine?: { row: number; col: number }[];
    winningSymbol?: string | null;
    reason?: string;
  };
}

export interface PlayerLeftEvent {
  playerId: string;
  reason?: string;
}

export interface RoomEventHandlers {
  onRoomUpdated?: (room: Room) => void;
  onPlayerLeft?: (event: PlayerLeftEvent) => void;
  onPlayerDisconnected?: (event: { playerId: string }) => void;
  onGameStarted?: (state: CaroGameState) => void;
  onGameStateUpdated?: (state: CaroGameState) => void;
  onGameOver?: (event: GameOverEvent) => void;
}

/**
 * Error thrown by realtime repositories carrying a backend response code for localization.
 */
export class RealtimeRequestError extends Error {
  constructor(public readonly code: string, message?: string) {
    super(message ?? code);
    this.name = "RealtimeRequestError";
  }
}

export interface RoomRepository {
  getSelfId(): string | null;
  createRoom(params: CreateRoomParams): Promise<Room>;
  joinRoom(params: JoinRoomParams): Promise<Room>;
  syncRoom(roomCode: string): Promise<Room>;
  leaveRoom(): Promise<void>;
  startGame(params: StartGameParams): Promise<CaroGameState>;
  sendGameAction(params: GameActionParams): Promise<void>;
  subscribe(handlers: RoomEventHandlers): () => void;
}
