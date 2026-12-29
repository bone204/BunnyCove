export type MessageType = "TEXT" | "STICKER" | "IMAGE" | "SYSTEM";

export interface ChatMessage {
  id: string;
  roomCode?: string | null;
  matchId?: string | null;
  senderId?: string | null;
  senderName?: string | null;
  senderAvatar?: string | null;
  content: string;
  type: MessageType;
  isEdited: boolean;
  editedAt?: string | null;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  /**
   * Local-only system event key (i18n key + params), rendered by the client.
   * Never sent to the server.
   */
  systemKey?: string;
  systemParams?: Record<string, string | number>;
}

export type StickerCategory = "emotion" | "reaction" | "action";

export type BunnyStickerId =
  | "bunny_happy"
  | "bunny_angry"
  | "bunny_love"
  | "bunny_playful"
  | "bunny_crying"
  | "bunny_cheer"
  | "bunny_sleepy"
  | "bunny_shocked";

export interface BunnySticker {
  id: string;
  name: string;
  category: StickerCategory;
  imageUrl: string;
}

export interface QuickReaction {
  id: string;
  textEn: string;
  textVi: string;
}

export interface ChatMessageDeletedEvent {
  messageId: string;
  roomCode: string | null;
  isDeleted: boolean;
}
