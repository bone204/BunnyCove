"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppDispatch, useAppSelector, store } from "../../infrastructure/rtk/store";
import {
  roomJoining,
  roomJoined,
  roomFailed,
  roomUpdated,
  playerRemoved,
  playerConnectionChanged,
  onlineGameUpdated,
  practiceGameUpdated,
  winRecorded,
  systemMessageAdded,
  roomReset,
} from "../../infrastructure/rtk/slices/roomSlice";
import { roomRepository } from "../../infrastructure/repositories/socket-room.repository";
import { RealtimeRequestError } from "../../domain/repositories/room.repository";
import { soundEngine } from "../../infrastructure/audio/sound-engine";
import { CaroDefaults } from "../../infrastructure/constants/game.constants";
import { ResponseCodes } from "../../infrastructure/constants/response-codes";
import { CARO_ACTIONS, type CaroGameState } from "../../domain/entities/caro.entity";
import {
  applyPracticeMove,
  createPracticeGame,
  passPracticeTurn,
  surrenderPracticeGame,
} from "../../domain/usecases/caro/caro-rules";
import { pickBunnyBotMove } from "../../domain/usecases/caro/caro-bot.usecase";
import { useI18n } from "../../infrastructure/locales/useI18n";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";
import { useToast } from "../components/common/Toast";

export const PRACTICE_HUMAN_ID = "practice-human";

export function useCaroRoom(roomCode: string) {
  const dispatch = useAppDispatch();
  const { t } = useI18n();
  const { getLocalizedError } = useLocalizedError();
  const { showToast } = useToast();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAppSelector((s) => s.auth);
  const roomState = useAppSelector((s) => s.room);
  const { room, selfId, status, errorCode, onlineGame, practiceGame, turnClockStartedAt, scores } =
    roomState;

  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const reportError = useCallback(
    (error: unknown) => {
      const code = error instanceof RealtimeRequestError ? error.code : ResponseCodes.SERVER_ERROR;
      soundEngine.playError();
      showToast(getLocalizedError(code), "error");
    },
    [getLocalizedError, showToast]
  );

  // ---- Join, sync and realtime subscriptions ----
  useEffect(() => {
    if (!isAuthenticated || !user || !roomCode) return;
    let cancelled = false;

    dispatch(roomJoining());

    const unsubscribe = roomRepository.subscribe({
      onRoomUpdated: (updated) => {
        const previous = store.getState().room.room;
        if (previous && previous.code === updated.code) {
          const known = new Set(previous.players.map((p) => p.id));
          updated.players
            .filter((p) => !known.has(p.id))
            .forEach((p) => {
              dispatch(systemMessageAdded({ key: "chat.system.player_joined", params: { name: p.name } }));
              soundEngine.playMessage();
            });
        }
        dispatch(roomUpdated(updated));
      },
      onPlayerLeft: (event) => {
        const leaving = store.getState().room.room?.players.find((p) => p.id === event.playerId);
        if (leaving) {
          dispatch(systemMessageAdded({ key: "chat.system.player_left", params: { name: leaving.name } }));
          const wasPlaying = Boolean(store.getState().room.onlineGame);
          if (wasPlaying) {
            showToast(tRef.current("caro.opponent_left", { name: leaving.name }), "info");
          }
        }
        dispatch(playerRemoved(event.playerId));
      },
      onPlayerDisconnected: (event) => {
        const target = store.getState().room.room?.players.find((p) => p.id === event.playerId);
        dispatch(playerConnectionChanged({ playerId: event.playerId, isConnected: false }));
        if (target) {
          dispatch(systemMessageAdded({ key: "chat.system.player_disconnected", params: { name: target.name } }));
        }
      },
      onGameStarted: (state) => {
        dispatch(onlineGameUpdated(state));
        dispatch(systemMessageAdded({ key: "chat.system.game_started", params: { round: state.roundNumber } }));
        soundEngine.playStart();
      },
      onGameStateUpdated: (state) => {
        const previous = store.getState().room.onlineGame;
        dispatch(onlineGameUpdated(state));
        if (state.lastMove && state.lastMove.moveNumber !== previous?.lastMove?.moveNumber) {
          soundEngine.playPlace(state.lastMove.symbol);
        }
      },
    });

    roomRepository
      .joinRoom({
        roomCode,
        playerName: user.displayName,
        avatarId: user.avatarUrl ?? undefined,
      })
      .then((joined) => {
        if (cancelled) return;
        dispatch(roomJoined({ room: joined, selfId: roomRepository.getSelfId() }));
        if (!store.getState().room.messages.some((m) => m.systemKey === "chat.system.room_ready")) {
          dispatch(systemMessageAdded({ key: "chat.system.room_ready", params: { code: joined.code } }));
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        dispatch(
          roomFailed(error instanceof RealtimeRequestError ? error.code : ResponseCodes.SERVER_ERROR)
        );
      });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [dispatch, isAuthenticated, roomCode, showToast, user]);

  // ---- Identity helpers ----
  const playerCount = room?.players.length ?? 0;
  const mode = onlineGame ? "ONLINE" : "PRACTICE";
  const game: CaroGameState | null = onlineGame ?? practiceGame;
  const selfPlayerId = onlineGame ? selfId : PRACTICE_HUMAN_ID;
  const selfRoomPlayer = room?.players.find((p) => p.id === selfId) ?? null;
  const isHost = Boolean(selfRoomPlayer?.isHost);
  const isMyTurn = Boolean(game && game.status === "PLAYING" && game.currentTurnPlayerId === selfPlayerId);
  const isBotTurn = Boolean(
    !onlineGame && practiceGame && practiceGame.status === "PLAYING" && practiceGame.currentTurnPlayerId === CaroDefaults.botPlayerId
  );

  // ---- Practice game lifecycle ----
  const startPractice = useCallback(
    (roundNumber: number) => {
      if (!user) return;
      dispatch(
        practiceGameUpdated(
          createPracticeGame({
            boardSize: CaroDefaults.boardSize,
            winLength: CaroDefaults.winLength,
            turnDurationSec: CaroDefaults.turnDurationSec,
            roundNumber,
            human: { playerId: PRACTICE_HUMAN_ID, name: user.displayName, avatarId: user.avatarUrl ?? undefined },
            bot: { playerId: CaroDefaults.botPlayerId, name: tRef.current("caro.bot_name") },
          })
        )
      );
    },
    [dispatch, user]
  );

  useEffect(() => {
    if (status === "joined" && !onlineGame && !practiceGame && user) {
      startPractice(1);
    }
  }, [status, onlineGame, practiceGame, user, startPractice]);

  // Bunny Bot thinking and moving
  useEffect(() => {
    if (!isBotTurn || !practiceGame) return;
    const delay =
      CaroDefaults.botThinkMinMs + Math.random() * (CaroDefaults.botThinkMaxMs - CaroDefaults.botThinkMinMs);
    const timer = window.setTimeout(() => {
      const current = store.getState().room.practiceGame;
      if (!current || current.status !== "PLAYING" || current.currentTurnPlayerId !== CaroDefaults.botPlayerId) return;
      const botSlot = current.players.find((p) => p.playerId === CaroDefaults.botPlayerId);
      if (!botSlot) return;
      const move = pickBunnyBotMove(current.board, botSlot.symbol);
      const next = applyPracticeMove(current, CaroDefaults.botPlayerId, move.row, move.col);
      if (next) {
        dispatch(practiceGameUpdated(next));
        soundEngine.playPlace(botSlot.symbol);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [isBotTurn, practiceGame, dispatch]);

  // ---- Result bookkeeping (scores, sounds, system log) ----
  const recordedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!game || game.status !== "FINISHED") return;
    const key = `${mode}-${game.roundNumber}-${game.moveCount}-${game.finishReason}`;
    if (recordedKeyRef.current === key) return;
    recordedKeyRef.current = key;

    if (game.winnerId) {
      dispatch(winRecorded(game.winnerId));
      const winnerName = game.players.find((p) => p.playerId === game.winnerId)?.name ?? "";
      dispatch(systemMessageAdded({ key: "chat.system.game_won", params: { name: winnerName, round: game.roundNumber } }));
      if (game.winnerId === selfPlayerId) soundEngine.playWin();
      else soundEngine.playLose();
    } else {
      dispatch(systemMessageAdded({ key: "chat.system.game_draw", params: { round: game.roundNumber } }));
    }
  }, [game, mode, selfPlayerId, dispatch]);

  // ---- Player actions ----
  const placeStone = useCallback(
    (row: number, col: number) => {
      if (!game || game.status !== "PLAYING" || !isMyTurn) return;
      if (game.board[row]?.[col] !== null) return;

      if (onlineGame) {
        roomRepository
          .sendGameAction({ actionType: CARO_ACTIONS.placeStone, payload: { row, col } })
          .catch(reportError);
        return;
      }

      const next = applyPracticeMove(game, PRACTICE_HUMAN_ID, row, col);
      if (next) {
        dispatch(practiceGameUpdated(next));
        const symbol = next.lastMove?.symbol;
        if (symbol) soundEngine.playPlace(symbol);
      }
    },
    [game, isMyTurn, onlineGame, dispatch, reportError]
  );

  const surrender = useCallback(() => {
    if (!game || game.status !== "PLAYING") return;
    if (onlineGame) {
      roomRepository.sendGameAction({ actionType: CARO_ACTIONS.surrender }).catch(reportError);
      return;
    }
    dispatch(practiceGameUpdated(surrenderPracticeGame(game, PRACTICE_HUMAN_ID)));
  }, [game, onlineGame, dispatch, reportError]);

  const handleTurnExpired = useCallback(() => {
    const current = store.getState().room;
    if (current.onlineGame) {
      if (current.onlineGame.status !== "PLAYING") return;
      roomRepository.sendGameAction({ actionType: CARO_ACTIONS.timeoutTurn }).catch(() => undefined);
      return;
    }
    if (current.practiceGame && current.practiceGame.status === "PLAYING") {
      if (current.practiceGame.currentTurnPlayerId === PRACTICE_HUMAN_ID) {
        showToast(tRef.current("caro.timeout_passed"), "warning");
        dispatch(practiceGameUpdated(passPracticeTurn(current.practiceGame)));
      }
    }
  }, [dispatch, showToast]);

  const startOnlineRound = useCallback(() => {
    const nextRound = (onlineGame?.roundNumber ?? 0) + 1;
    roomRepository
      .startGame({ gameType: CaroDefaults.gameType, config: { roundNumber: nextRound } })
      .catch(reportError);
  }, [onlineGame, reportError]);

  const startNextPractice = useCallback(() => {
    startPractice((practiceGame?.roundNumber ?? 0) + 1);
  }, [practiceGame, startPractice]);

  const leave = useCallback(async () => {
    try {
      await roomRepository.leaveRoom();
    } catch {
      // Leaving is best-effort; the server also cleans up on disconnect.
    }
    dispatch(roomReset());
  }, [dispatch]);

  return useMemo(
    () => ({
      user,
      isAuthenticated,
      isAuthLoading,
      room,
      status,
      errorCode,
      game,
      mode,
      playerCount,
      selfId,
      selfPlayerId,
      isHost,
      isMyTurn,
      isBotTurn,
      scores,
      turnClockStartedAt,
      placeStone,
      surrender,
      handleTurnExpired,
      startOnlineRound,
      startNextPractice,
      leave,
    }),
    [
      user,
      isAuthenticated,
      isAuthLoading,
      room,
      status,
      errorCode,
      game,
      mode,
      playerCount,
      selfId,
      selfPlayerId,
      isHost,
      isMyTurn,
      isBotTurn,
      scores,
      turnClockStartedAt,
      placeStone,
      surrender,
      handleTurnExpired,
      startOnlineRound,
      startNextPractice,
      leave,
    ]
  );
}
