import type { ChatMessage, MessageType } from "../../domain/entities/chat.entity";

export interface ChatMessageDto {
  id: string;
  roomCode?: string | null;
  matchId?: string | null;
  senderId?: string | null;
  senderName?: string | null;
  senderAvatar?: string | null;
  content: string;
  type: MessageType;
  isEdited?: boolean;
  editedAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
  createdAt: string;
}

export const ChatMapper = {
  toEntity(dto: ChatMessageDto): ChatMessage {
    return {
      id: dto.id,
      roomCode: dto.roomCode ?? null,
      matchId: dto.matchId ?? null,
      senderId: dto.senderId ?? null,
      senderName: dto.senderName ?? null,
      senderAvatar: dto.senderAvatar ?? null,
      content: dto.content,
      type: dto.type,
      isEdited: Boolean(dto.isEdited),
      editedAt: dto.editedAt ?? null,
      isDeleted: Boolean(dto.isDeleted),
      deletedAt: dto.deletedAt ?? null,
      createdAt: dto.createdAt ?? new Date().toISOString(),
    };
  },
};
