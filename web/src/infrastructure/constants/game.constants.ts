/**
 * Centralized gameplay, realtime and audio constants for the Web client.
 */
export const CaroDefaults = {
  gameType: "caro",
  boardSize: 15,
  winLength: 5,
  turnDurationSec: 30,
  maxPlayers: 2,
  lowTimeThresholdSec: 10,
  tickWarningSec: 5,
  starPoints: [3, 7, 11] as readonly number[],
  botThinkMinMs: 420,
  botThinkMaxMs: 880,
  botPlayerId: "bunny-bot",
  burstParticleCount: 9,
  freshMoveWindowMs: 1400,
  confettiPieceCount: 42,
} as const;

export const RealtimeDefaults = {
  ackTimeoutMs: 8000,
  floatingStickerMs: 2600,
  chatMaxLength: 300,
  chatHistoryLimit: 50,
} as const;

export const SoundDefaults = {
  masterVolume: 0.22,
} as const;

export const RoomCodeRules = {
  minLength: 4,
  maxLength: 12,
  pattern: /^[A-Z0-9-]+$/,
} as const;
