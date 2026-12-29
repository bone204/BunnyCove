"use client";

import { useEffect, useRef, useState } from "react";

interface UseTurnClockParams {
  startedAt: number | null;
  durationSec: number;
  active: boolean;
  onExpire: () => void;
}

/**
 * Local countdown driven by the moment the client received the turn, so server and
 * client clock skew never distorts the progress bar.
 */
export function useTurnClock({ startedAt, durationSec, active, onExpire }: UseTurnClockParams) {
  const [now, setNow] = useState<number>(() => Date.now());
  const expireRef = useRef(onExpire);
  const firedForRef = useRef<number | null>(null);

  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!active || !startedAt) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [active, startedAt]);

  const elapsedSec = startedAt ? (now - startedAt) / 1000 : 0;
  const remainingSec = Math.min(durationSec, Math.max(0, durationSec - elapsedSec));

  useEffect(() => {
    if (active && startedAt && remainingSec <= 0 && firedForRef.current !== startedAt) {
      firedForRef.current = startedAt;
      expireRef.current();
    }
  }, [active, startedAt, remainingSec]);

  return {
    remainingSec,
    ratio: durationSec > 0 ? remainingSec / durationSec : 0,
  };
}
