/**
 * Unified Socket.IO acknowledgement envelope returned by NestJS gateways.
 */
export interface SocketAckDto<TData = unknown> {
  success: boolean;
  code?: string;
  data?: TData;
  error?: {
    code: string;
    message?: string;
  };
  [extra: string]: unknown;
}

export interface SocketBroadcastDto<TData = unknown> {
  success: boolean;
  code?: string;
  data: TData;
}
