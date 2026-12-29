import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Room } from "../../../domain/entities/room.entity";
import type { CaroGameState } from "../../../domain/entities/caro.entity";
import type { ChatMessage, ChatMessageDeletedEvent } from "../../../domain/entities/chat.entity";

export type RoomConnectionStatus = "idle" | "joining" | "joined" | "error";

export interface FloatingSticker {
  key: string;
  senderId: string;
  stickerId: string;
}

export interface RoomSliceState {
  room: Room | null;
  selfId: string | null;
  status: RoomConnectionStatus;
  errorCode: string | null;
  onlineGame: CaroGameState | null;
  practiceGame: CaroGameState | null;
  /** Local timestamp when the current turn was received (avoids server/client clock skew). */
  turnClockStartedAt: number | null;
  scores: Record<string, number>;
  messages: ChatMessage[];
  floatingStickers: FloatingSticker[];
}

const initialState: RoomSliceState = {
  room: null,
  selfId: null,
  status: "idle",
  errorCode: null,
  onlineGame: null,
  practiceGame: null,
  turnClockStartedAt: null,
  scores: {},
  messages: [],
  floatingStickers: [],
};

function turnChanged(prev: CaroGameState | null, next: CaroGameState): boolean {
  return (
    !prev ||
    prev.roundNumber !== next.roundNumber ||
    prev.currentTurnPlayerId !== next.currentTurnPlayerId ||
    prev.moveCount !== next.moveCount ||
    prev.turnStartedAt !== next.turnStartedAt
  );
}

export const roomSlice = createSlice({
  name: "room",
  initialState,
  reducers: {
    roomJoining(state) {
      state.status = "joining";
      state.errorCode = null;
    },
    roomJoined(state, action: PayloadAction<{ room: Room; selfId: string | null }>) {
      const isNewRoom = state.room?.code !== action.payload.room.code;
      if (isNewRoom) {
        state.messages = [];
        state.scores = {};
        state.practiceGame = null;
        state.onlineGame = null;
      }
      state.room = action.payload.room;
      state.selfId = action.payload.selfId;
      state.status = "joined";
      state.errorCode = null;

      const restored = action.payload.room.gameState;
      const playerIds = new Set(action.payload.room.players.map((p) => p.id));
      if (
        restored &&
        restored.gameType === "caro" &&
        restored.players.every((slot) => playerIds.has(slot.playerId))
      ) {
        state.onlineGame = restored;
        state.turnClockStartedAt = Date.now();
      }
    },
    roomFailed(state, action: PayloadAction<string>) {
      state.status = "error";
      state.errorCode = action.payload;
    },
    roomUpdated(state, action: PayloadAction<Room>) {
      if (!state.room || state.room.code !== action.payload.code) return;
      state.room = { ...action.payload, gameState: state.room.gameState };
    },
    playerRemoved(state, action: PayloadAction<string>) {
      if (!state.room) return;
      state.room.players = state.room.players.filter((p) => p.id !== action.payload);
      if (state.room.players.length > 0 && !state.room.players.some((p) => p.isHost)) {
        state.room.players[0].isHost = true;
        state.room.hostSocketId = state.room.players[0].id;
      }
      if (state.onlineGame?.players.some((slot) => slot.playerId === action.payload)) {
        state.onlineGame = null;
        state.turnClockStartedAt = null;
      }
    },
    playerConnectionChanged(state, action: PayloadAction<{ playerId: string; isConnected: boolean }>) {
      const player = state.room?.players.find((p) => p.id === action.payload.playerId);
      if (player) player.isConnected = action.payload.isConnected;
    },
    onlineGameUpdated(state, action: PayloadAction<CaroGameState>) {
      if (turnChanged(state.onlineGame, action.payload)) {
        state.turnClockStartedAt = Date.now();
      }
      state.onlineGame = action.payload;
      state.practiceGame = null;
    },
    onlineGameCleared(state) {
      state.onlineGame = null;
      state.turnClockStartedAt = null;
    },
    practiceGameUpdated(state, action: PayloadAction<CaroGameState | null>) {
      if (action.payload && turnChanged(state.practiceGame, action.payload)) {
        state.turnClockStartedAt = Date.now();
      }
      state.practiceGame = action.payload;
    },
    winRecorded(state, action: PayloadAction<string>) {
      state.scores[action.payload] = (state.scores[action.payload] ?? 0) + 1;
    },
    chatHistoryMerged(state, action: PayloadAction<ChatMessage[]>) {
      const known = new Set(state.messages.map((m) => m.id));
      const incoming = action.payload.filter((m) => !known.has(m.id));
      state.messages = [...incoming, ...state.messages].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    },
    chatMessageUpserted(state, action: PayloadAction<ChatMessage>) {
      const idx = state.messages.findIndex((m) => m.id === action.payload.id);
      if (idx >= 0) {
        state.messages[idx] = { ...state.messages[idx], ...action.payload };
      } else {
        state.messages.push(action.payload);
      }
    },
    chatMessageDeleted(state, action: PayloadAction<ChatMessageDeletedEvent>) {
      const target = state.messages.find((m) => m.id === action.payload.messageId);
      if (target) {
        target.isDeleted = true;
        target.content = "";
      }
    },
    systemMessageAdded(
      state,
      action: PayloadAction<{ key: string; params?: Record<string, string | number> }>
    ) {
      const now = new Date().toISOString();
      state.messages.push({
        id: `system-${now}-${state.messages.length}`,
        content: "",
        type: "SYSTEM",
        isEdited: false,
        isDeleted: false,
        createdAt: now,
        systemKey: action.payload.key,
        systemParams: action.payload.params,
      });
    },
    floatingStickerAdded(state, action: PayloadAction<FloatingSticker>) {
      state.floatingStickers = [
        ...state.floatingStickers.filter((s) => s.senderId !== action.payload.senderId),
        action.payload,
      ];
    },
    floatingStickerRemoved(state, action: PayloadAction<string>) {
      state.floatingStickers = state.floatingStickers.filter((s) => s.key !== action.payload);
    },
    roomReset() {
      return initialState;
    },
  },
});

export const {
  roomJoining,
  roomJoined,
  roomFailed,
  roomUpdated,
  playerRemoved,
  playerConnectionChanged,
  onlineGameUpdated,
  onlineGameCleared,
  practiceGameUpdated,
  winRecorded,
  chatHistoryMerged,
  chatMessageUpserted,
  chatMessageDeleted,
  systemMessageAdded,
  floatingStickerAdded,
  floatingStickerRemoved,
  roomReset,
} = roomSlice.actions;

export default roomSlice.reducer;
