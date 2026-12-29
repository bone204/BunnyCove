import type { ChatMessage, ChatMessageDeletedEvent } from "../entities/chat.entity";

export interface ChatEventHandlers {
  onMessage?: (message: ChatMessage) => void;
  onMessageEdited?: (message: ChatMessage) => void;
  onMessageDeleted?: (event: ChatMessageDeletedEvent) => void;
}

export interface ChatRepository {
  sendText(roomCode: string, text: string): Promise<ChatMessage>;
  sendSticker(roomCode: string, stickerId: string): Promise<ChatMessage>;
  editMessage(messageId: string, text: string): Promise<ChatMessage>;
  deleteMessage(messageId: string): Promise<ChatMessageDeletedEvent>;
  subscribe(handlers: ChatEventHandlers): () => void;
}
