import { baseApi } from "./baseApi";
import { AppUrls } from "../../constants/app-urls";
import { RealtimeDefaults } from "../../constants/game.constants";
import type { ChatMessage } from "../../../domain/entities/chat.entity";
import { ChatMapper, type ChatMessageDto } from "../../../application/mappers/chat.mapper";

interface RoomHistoryEnvelope {
  success: boolean;
  code: string;
  data: { messages: ChatMessageDto[]; total: number };
}

export const chatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRoomMessages: builder.query<ChatMessage[], string>({
      query: (roomCode) => ({
        url: AppUrls.paths.chatRoomMessages(roomCode),
        params: { limit: RealtimeDefaults.chatHistoryLimit },
      }),
      transformResponse: (response: RoomHistoryEnvelope) =>
        (response?.data?.messages ?? []).map((dto) => ChatMapper.toEntity(dto)),
      providesTags: (_result, _error, roomCode) => [{ type: "Chat", id: roomCode }],
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetRoomMessagesQuery } = chatApi;
