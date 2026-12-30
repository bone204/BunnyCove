"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Send, Smile, Pencil, Undo2, X, Check, MessageCircle } from "lucide-react";
import type { ChatMessage } from "../../../domain/entities/chat.entity";
import { BUNNY_STICKER_IDS, QUICK_REACTION_IDS } from "../../../infrastructure/constants/stickers";
import { RealtimeDefaults } from "../../../infrastructure/constants/game.constants";
import { useI18n } from "../../../infrastructure/locales/useI18n";
import { Dialog } from "../common/Dialog";
import { BunnyStickerArt } from "./BunnyStickerArt";

interface RoomChatPanelProps {
  messages: ChatMessage[];
  selfId: string | null;
  memberCount: number;
  onClose?: () => void;
  onSendText: (text: string) => Promise<boolean>;
  onSendSticker: (stickerId: string) => Promise<boolean>;
  onEdit: (messageId: string, text: string) => Promise<boolean>;
  onRecall: (messageId: string) => Promise<boolean>;
}

export function RoomChatPanel({
  messages,
  selfId,
  memberCount,
  onClose,
  onSendText,
  onSendSticker,
  onEdit,
  onRecall,
}: RoomChatPanelProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  const [showStickers, setShowStickers] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [recallTarget, setRecallTarget] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const lastMessageId = messages[messages.length - 1]?.id;
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [lastMessageId, showStickers]);

  const isEditing = editingId !== null;

  const submit = async () => {
    const text = draft.trim();
    if (!text) return;
    const ok = isEditing ? await onEdit(editingId as string, text) : await onSendText(text);
    if (ok) {
      setDraft("");
      setEditingId(null);
    }
  };

  const startEdit = (message: ChatMessage) => {
    setEditingId(message.id);
    setDraft(message.content);
    setShowStickers(false);
    inputRef.current?.focus();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft("");
  };

  const sendSticker = async (id: string) => {
    await onSendSticker(id);
    setShowStickers(false);
  };

  const renderedMessages = useMemo(() => messages, [messages]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[24px] border border-border bg-surface-elevated card-shadow">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-skyIsle-chip text-skyIsle">
            <MessageCircle className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-foreground">{t("chat.title")}</p>
            <p className="truncate text-[11px] font-bold text-textSecondary">
              {t("chat.subtitle", { count: memberCount })}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t("chat.close_chat")}
            className="flex h-9 w-9 shrink-0 cursor-pointer select-none items-center justify-center rounded-full border border-border text-foreground transition-transform active:scale-90 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div ref={listRef} className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3">
        {renderedMessages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
            <BunnyStickerArt stickerId="bunny_happy" className="h-20 w-20" />
            <p className="text-sm font-black text-foreground">{t("chat.empty_title")}</p>
            <p className="text-xs font-semibold text-textSecondary">{t("chat.empty_desc")}</p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {renderedMessages.map((message) => {
            if (message.type === "SYSTEM") {
              return (
                <motion.p
                  key={message.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mx-auto w-fit max-w-full rounded-full bg-surface-subtle px-3 py-1 text-center text-[11px] font-bold text-textSecondary"
                >
                  {t(message.systemKey ?? "", message.systemParams)}
                </motion.p>
              );
            }

            const mine = Boolean(selfId) && message.senderId === selfId;
            const isSticker = message.type === "STICKER" && !message.isDeleted;
            const canModify = mine && !message.isDeleted;

            return (
              <motion.div
                key={message.id}
                layout="position"
                initial={{ opacity: 0, y: 14, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
              >
                {!mine && (
                  <span className="mb-0.5 px-1 text-[10px] font-extrabold text-textSecondary">
                    {message.senderName}
                  </span>
                )}

                {message.isDeleted ? (
                  <span className="rounded-2xl border border-dashed border-border px-3 py-1.5 text-xs font-semibold italic text-textSecondary">
                    {t("chat.recalled")}
                  </span>
                ) : isSticker ? (
                  <motion.div
                    initial={{ scale: 0.3, rotate: mine ? 14 : -14 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 11 }}
                    className="h-20 w-20 rounded-3xl bg-surface-subtle p-1"
                  >
                    <BunnyStickerArt stickerId={message.content} className="h-full w-full" />
                  </motion.div>
                ) : (
                  <span
                    className={`max-w-[85%] break-words rounded-2xl px-3.5 py-2 text-sm font-semibold leading-snug ${
                      mine
                        ? "rounded-br-md bg-chatBubble text-chatBubble-foreground"
                        : "rounded-bl-md bg-surface-subtle text-foreground"
                    }`}
                  >
                    {message.content}
                  </span>
                )}

                <div className="mt-0.5 flex items-center gap-1.5 px-1">
                  {message.isEdited && !message.isDeleted && (
                    <span className="text-[10px] font-bold text-textSecondary">{t("chat.edited")}</span>
                  )}
                  {canModify && message.type === "TEXT" && (
                    <button
                      type="button"
                      onClick={() => startEdit(message)}
                      aria-label={t("chat.edit")}
                      title={t("chat.edit")}
                      className="cursor-pointer select-none rounded-full p-1 text-textSecondary transition-colors hover:text-foreground"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  )}
                  {canModify && (
                    <button
                      type="button"
                      onClick={() => setRecallTarget(message.id)}
                      aria-label={t("chat.recall")}
                      title={t("chat.recall")}
                      className="cursor-pointer select-none rounded-full p-1 text-textSecondary transition-colors hover:text-error"
                    >
                      <Undo2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Quick reactions */}
      <div className="flex shrink-0 flex-wrap gap-1.5 border-t border-border px-3 py-2">
        {QUICK_REACTION_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onSendText(t(`chat.reactions.${id}`))}
            className="shrink-0 cursor-pointer select-none whitespace-nowrap rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-extrabold text-foreground transition-all hover:border-primary hover:bg-primary-soft active:scale-95"
          >
            {t(`chat.reactions.${id}`)}
          </button>
        ))}
      </div>

      {/* Sticker tray */}
      <AnimatePresence initial={false}>
        {showStickers && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="shrink-0 overflow-hidden border-t border-border"
          >
            <div className="grid grid-cols-4 gap-2 p-3">
              {BUNNY_STICKER_IDS.map((id) => (
                <motion.button
                  key={id}
                  type="button"
                  whileHover={{ scale: 1.12, rotate: -4 }}
                  whileTap={{ scale: 0.82 }}
                  onClick={() => sendSticker(id)}
                  title={t(`chat.sticker_names.${id}`)}
                  aria-label={t(`chat.sticker_names.${id}`)}
                  className="aspect-square cursor-pointer select-none rounded-2xl border border-border bg-surface-subtle p-1.5 transition-colors hover:border-primary"
                >
                  <BunnyStickerArt stickerId={id} className="h-full w-full" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Composer */}
      <div className="shrink-0 border-t border-border p-3">
        {isEditing && (
          <div className="mb-2 flex items-center justify-between rounded-full bg-warning-soft px-3 py-1 text-[11px] font-extrabold text-warning-text">
            <span>{t("chat.editing_banner")}</span>
            <button type="button" onClick={cancelEdit} className="cursor-pointer select-none underline">
              {t("chat.cancel_edit")}
            </button>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setShowStickers((v) => !v)}
            aria-label={t("chat.stickers")}
            title={t("chat.stickers")}
            className={`flex h-11 w-11 shrink-0 cursor-pointer select-none items-center justify-center rounded-full border transition-all active:scale-90 ${
              showStickers ? "border-primary bg-primary-soft text-primary-text" : "border-border bg-surface text-foreground"
            }`}
          >
            <Smile className="h-5 w-5" />
          </button>
          <input
            ref={inputRef}
            value={draft}
            maxLength={RealtimeDefaults.chatMaxLength}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t("chat.placeholder")}
            className="h-11 min-w-0 flex-1 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground outline-none transition-all placeholder:text-textSecondary focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label={isEditing ? t("chat.save_edit") : t("chat.send")}
            title={isEditing ? t("chat.save_edit") : t("chat.send")}
            className="flex h-11 w-11 shrink-0 cursor-pointer select-none items-center justify-center rounded-full bg-primary text-primary-foreground transition-all active:scale-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isEditing ? <Check className="h-5 w-5" /> : <Send className="h-4.5 w-4.5" />}
          </button>
        </form>
      </div>

      <Dialog
        isOpen={recallTarget !== null}
        onClose={() => setRecallTarget(null)}
        type="confirm"
        title={t("chat.recall_confirm_title")}
        message={t("chat.recall_confirm_message")}
        confirmText={t("chat.recall_confirm_btn")}
        cancelText={t("dialogCancel")}
        onConfirm={() => {
          if (recallTarget) void onRecall(recallTarget);
          setRecallTarget(null);
        }}
      />
    </div>
  );
}
