"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector, store } from "../../infrastructure/rtk/store";
import {
  chatHistoryMerged,
  chatMessageUpserted,
  chatMessageDeleted,
  floatingStickerAdded,
  floatingStickerRemoved,
} from "../../infrastructure/rtk/slices/roomSlice";
import { useGetRoomMessagesQuery } from "../../infrastructure/rtk/api/chatApi";
import { chatRepository } from "../../infrastructure/repositories/socket-chat.repository";
import { RealtimeRequestError } from "../../domain/repositories/room.repository";
import { RealtimeDefaults } from "../../infrastructure/constants/game.constants";
import { ResponseCodes } from "../../infrastructure/constants/response-codes";
import { soundEngine } from "../../infrastructure/audio/sound-engine";
import { useLocalizedError } from "../../infrastructure/locales/useLocalizedError";
import { useToast } from "../components/common/Toast";

/**
 * Realtime room chat: history load, live subscription and send/edit/recall actions.
 */
export function useRoomChat(roomCode: string, enabled: boolean) {
  const dispatch = useAppDispatch();
  const { getLocalizedError } = useLocalizedError();
  const { showToast } = useToast();
  const messages = useAppSelector((s) => s.room.messages);
  const floatingStickers = useAppSelector((s) => s.room.floatingStickers);
  const selfId = useAppSelector((s) => s.room.selfId);

  const { data: history } = useGetRoomMessagesQuery(roomCode, { skip: !enabled || !roomCode });

  useEffect(() => {
    if (history && history.length > 0) dispatch(chatHistoryMerged(history));
  }, [history, dispatch]);

  useEffect(() => {
    if (!enabled) return;
    return chatRepository.subscribe({
      onMessage: (message) => {
        dispatch(chatMessageUpserted(message));
        const mine = message.senderId && message.senderId === store.getState().room.selfId;
        if (!mine) {
          if (message.type === "STICKER") soundEngine.playSticker();
          else soundEngine.playMessage();
        }
        if (message.type === "STICKER" && message.senderId) {
          const key = `${message.id}`;
          dispatch(
            floatingStickerAdded({ key, senderId: message.senderId, stickerId: message.content })
          );
          window.setTimeout(() => dispatch(floatingStickerRemoved(key)), RealtimeDefaults.floatingStickerMs);
        }
      },
      onMessageEdited: (message) => dispatch(chatMessageUpserted(message)),
      onMessageDeleted: (event) => dispatch(chatMessageDeleted(event)),
    });
  }, [enabled, dispatch]);

  const reportError = useCallback(
    (error: unknown) => {
      const code = error instanceof RealtimeRequestError ? error.code : ResponseCodes.SERVER_ERROR;
      showToast(getLocalizedError(code), "error");
    },
    [getLocalizedError, showToast]
  );

  const sendText = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean) return false;
      try {
        await chatRepository.sendText(roomCode, clean);
        return true;
      } catch (error) {
        reportError(error);
        return false;
      }
    },
    [roomCode, reportError]
  );

  const sendSticker = useCallback(
    async (stickerId: string) => {
      try {
        await chatRepository.sendSticker(roomCode, stickerId);
        return true;
      } catch (error) {
        reportError(error);
        return false;
      }
    },
    [roomCode, reportError]
  );

  const editMessage = useCallback(
    async (messageId: string, text: string) => {
      try {
        const updated = await chatRepository.editMessage(messageId, text);
        dispatch(chatMessageUpserted(updated));
        return true;
      } catch (error) {
        reportError(error);
        return false;
      }
    },
    [dispatch, reportError]
  );

  const recallMessage = useCallback(
    async (messageId: string) => {
      try {
        const result = await chatRepository.deleteMessage(messageId);
        dispatch(chatMessageDeleted(result));
        return true;
      } catch (error) {
        reportError(error);
        return false;
      }
    },
    [dispatch, reportError]
  );

  return { messages, floatingStickers, selfId, sendText, sendSticker, editMessage, recallMessage };
}
