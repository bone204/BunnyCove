import type { ChatMessage, ChatMessageDeletedEvent } from "../../domain/entities/chat.entity";
import type { ChatEventHandlers, ChatRepository } from "../../domain/repositories/chat.repository";
import type { SocketAckDto, SocketBroadcastDto } from "../../application/dto/socket.dto";
import { ChatMapper, type ChatMessageDto } from "../../application/mappers/chat.mapper";
import { emitWithAck, ensureSocket } from "../socket/socket-request";

export class SocketChatRepository implements ChatRepository {
  async sendText(roomCode: string, text: string): Promise<ChatMessage> {
    const res = await emitWithAck<SocketAckDto<ChatMessageDto>>("chat:send_message", {
      roomCode,
      text,
    });
    return ChatMapper.toEntity(res.data as ChatMessageDto);
  }

  async sendSticker(roomCode: string, stickerId: string): Promise<ChatMessage> {
    const res = await emitWithAck<SocketAckDto<ChatMessageDto>>("chat:send_sticker", {
      roomCode,
      stickerId,
    });
    return ChatMapper.toEntity(res.data as ChatMessageDto);
  }

  async editMessage(messageId: string, text: string): Promise<ChatMessage> {
    const res = await emitWithAck<SocketAckDto<ChatMessageDto>>("chat:edit_message", {
      messageId,
      text,
    });
    return ChatMapper.toEntity(res.data as ChatMessageDto);
  }

  async deleteMessage(messageId: string): Promise<ChatMessageDeletedEvent> {
    const res = await emitWithAck<SocketAckDto<ChatMessageDeletedEvent>>("chat:delete_message", {
      messageId,
    });
    return res.data as ChatMessageDeletedEvent;
  }

  subscribe(handlers: ChatEventHandlers): () => void {
    const socket = ensureSocket();

    const onNew = (envelope: SocketBroadcastDto<ChatMessageDto>) => {
      if (envelope?.data) handlers.onMessage?.(ChatMapper.toEntity(envelope.data));
    };
    const onEdited = (envelope: SocketBroadcastDto<ChatMessageDto>) => {
      if (envelope?.data) handlers.onMessageEdited?.(ChatMapper.toEntity(envelope.data));
    };
    const onDeleted = (envelope: SocketBroadcastDto<ChatMessageDeletedEvent>) => {
      if (envelope?.data) handlers.onMessageDeleted?.(envelope.data);
    };

    socket.on("chat:new_message", onNew);
    socket.on("chat:message_edited", onEdited);
    socket.on("chat:message_deleted", onDeleted);

    return () => {
      socket.off("chat:new_message", onNew);
      socket.off("chat:message_edited", onEdited);
      socket.off("chat:message_deleted", onDeleted);
    };
  }
}

export const chatRepository: ChatRepository = new SocketChatRepository();
