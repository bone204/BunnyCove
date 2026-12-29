import type { Room } from "../../domain/entities/room.entity";
import type { CaroGameState } from "../../domain/entities/caro.entity";
import type {
  CreateRoomParams,
  GameActionParams,
  GameOverEvent,
  JoinRoomParams,
  PlayerLeftEvent,
  RoomEventHandlers,
  RoomRepository,
  StartGameParams,
} from "../../domain/repositories/room.repository";
import type { SocketAckDto, SocketBroadcastDto } from "../../application/dto/socket.dto";
import { emitWithAck, ensureSocket } from "../socket/socket-request";
import { socketClient } from "../socket/socket-client";

export class SocketRoomRepository implements RoomRepository {
  getSelfId(): string | null {
    return socketClient.getSocket()?.id ?? null;
  }

  async createRoom(params: CreateRoomParams): Promise<Room> {
    const res = await emitWithAck<SocketAckDto<Room>>("room:create", params);
    return res.data as Room;
  }

  async joinRoom(params: JoinRoomParams): Promise<Room> {
    const res = await emitWithAck<SocketAckDto<Room>>("room:join", {
      ...params,
      roomCode: params.roomCode.trim().toUpperCase(),
    });
    return res.data as Room;
  }

  async syncRoom(roomCode: string): Promise<Room> {
    const res = await emitWithAck<SocketAckDto<Room>>("room:sync", { roomCode });
    return res.data as Room;
  }

  async leaveRoom(): Promise<void> {
    await emitWithAck("room:leave", {});
  }

  async startGame(params: StartGameParams): Promise<CaroGameState> {
    const res = await emitWithAck<SocketAckDto & { state?: CaroGameState }>("game:start", params);
    return res.state as CaroGameState;
  }

  async sendGameAction(params: GameActionParams): Promise<void> {
    await emitWithAck("game:action", params);
  }

  subscribe(handlers: RoomEventHandlers): () => void {
    const socket = ensureSocket();

    const onRoomEnvelope = (envelope: SocketBroadcastDto<Room>) => {
      if (envelope?.data) handlers.onRoomUpdated?.(envelope.data);
    };
    const onPlayerLeft = (envelope: SocketBroadcastDto<PlayerLeftEvent>) => {
      if (envelope?.data) handlers.onPlayerLeft?.(envelope.data);
    };
    const onPlayerDisconnected = (envelope: SocketBroadcastDto<{ playerId: string }>) => {
      if (envelope?.data) handlers.onPlayerDisconnected?.(envelope.data);
    };
    const onGameStarted = (envelope: SocketBroadcastDto<{ state: CaroGameState }>) => {
      if (envelope?.data?.state) handlers.onGameStarted?.(envelope.data.state);
    };
    const onStateUpdate = (envelope: SocketBroadcastDto<{ state: CaroGameState }>) => {
      if (envelope?.data?.state) handlers.onGameStateUpdated?.(envelope.data.state);
    };
    const onGameOver = (envelope: SocketBroadcastDto<GameOverEvent>) => {
      if (envelope?.data) handlers.onGameOver?.(envelope.data);
    };

    socket.on("room:player_joined", onRoomEnvelope);
    socket.on("room:ready_update", onRoomEnvelope);
    socket.on("room:player_left", onPlayerLeft);
    socket.on("room:player_disconnected", onPlayerDisconnected);
    socket.on("game:started", onGameStarted);
    socket.on("game:state_update", onStateUpdate);
    socket.on("game:over", onGameOver);

    return () => {
      socket.off("room:player_joined", onRoomEnvelope);
      socket.off("room:ready_update", onRoomEnvelope);
      socket.off("room:player_left", onPlayerLeft);
      socket.off("room:player_disconnected", onPlayerDisconnected);
      socket.off("game:started", onGameStarted);
      socket.off("game:state_update", onStateUpdate);
      socket.off("game:over", onGameOver);
    };
  }
}

export const roomRepository: RoomRepository = new SocketRoomRepository();
