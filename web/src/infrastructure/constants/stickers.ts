import type { BunnyStickerId } from "../../domain/entities/chat.entity";

/**
 * Bunny sticker identifiers synchronized 1:1 with server `BUNNY_STICKERS`.
 * Stickers are rendered as bespoke vector illustrations on the client (no remote image dependency).
 */
export const BUNNY_STICKER_IDS: readonly BunnyStickerId[] = [
  "bunny_happy",
  "bunny_love",
  "bunny_cheer",
  "bunny_playful",
  "bunny_shocked",
  "bunny_crying",
  "bunny_angry",
  "bunny_sleepy",
] as const;

/**
 * Quick reaction identifiers synchronized 1:1 with server `QUICK_REACTIONS`.
 * Labels are resolved from locale dictionaries (`chat.reactions.*`).
 */
export const QUICK_REACTION_IDS = [
  "reaction_your_turn",
  "reaction_good_move",
  "reaction_wait_a_sec",
  "reaction_prepare_to_lose",
  "reaction_good_game",
] as const;

export function isBunnyStickerId(value: string): value is BunnyStickerId {
  return (BUNNY_STICKER_IDS as readonly string[]).includes(value);
}
