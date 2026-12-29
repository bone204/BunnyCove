import type { Socket } from "socket.io-client";
import { socketClient } from "./socket-client";
import type { SocketAckDto } from "../../application/dto/socket.dto";
import { RealtimeRequestError } from "../../domain/repositories/room.repository";
import { ResponseCodes } from "../constants/response-codes";
import { RealtimeDefaults } from "../constants/game.constants";

export function ensureSocket(): Socket {
  return socketClient.connect();
}

/**
 * Emits a Socket.IO event and resolves with the acknowledgement envelope.
 * Rejects with a RealtimeRequestError carrying the backend response code for localization.
 */
export function emitWithAck<TResponse extends SocketAckDto = SocketAckDto>(
  event: string,
  payload?: unknown
): Promise<TResponse> {
  const socket = ensureSocket();

  return new Promise<TResponse>((resolve, reject) => {
    socket
      .timeout(RealtimeDefaults.ackTimeoutMs)
      .emit(event, payload ?? {}, (err: Error | null, response: TResponse) => {
        if (err) {
          reject(new RealtimeRequestError(ResponseCodes.SERVER_ERROR, err.message));
          return;
        }
        if (!response?.success) {
          reject(
            new RealtimeRequestError(
              response?.error?.code ?? ResponseCodes.SERVER_ERROR,
              response?.error?.message
            )
          );
          return;
        }
        resolve(response);
      });
  });
}
