"use client";

import React, { useMemo } from "react";
import { motion } from "motion/react";
import { Sparkle } from "lucide-react";
import type { CaroSymbol } from "../../../domain/entities/caro.entity";
import { CaroDefaults } from "../../../infrastructure/constants/game.constants";

interface PlacementBurstProps {
  symbol: CaroSymbol;
}

const CARROT_PARTICLES = ["text-carrot", "text-honey", "text-success"];
const BOW_PARTICLES = ["text-bow", "text-bow-hover", "text-honey"];

/**
 * Radial sparkle burst plus expanding ripple ring shown when a piece lands.
 */
export function PlacementBurst({ symbol }: PlacementBurstProps) {
  const palette = symbol === "X" ? CARROT_PARTICLES : BOW_PARTICLES;

  const particles = useMemo(
    () =>
      Array.from({ length: CaroDefaults.burstParticleCount }, (_, index) => {
        const angle = (index / CaroDefaults.burstParticleCount) * Math.PI * 2 + 0.3;
        const distance = 20 + (index % 3) * 9;
        return {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          size: 8 + (index % 3) * 3,
          color: palette[index % palette.length],
          delay: (index % 3) * 0.03,
        };
      }),
    [palette]
  );

  return (
    <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <motion.span
        className="absolute inset-[8%] rounded-full border-2 border-honey"
        initial={{ scale: 0.3, opacity: 0.9 }}
        animate={{ scale: 2.4, opacity: 0 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
      />
      {particles.map((particle, index) => (
        <motion.span
          key={index}
          className={`absolute ${particle.color}`}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{ x: particle.x, y: particle.y, scale: [0.4, 1.2, 0], opacity: [1, 1, 0], rotate: 140 }}
          transition={{ duration: 0.72, ease: "easeOut", delay: particle.delay }}
        >
          <Sparkle style={{ width: particle.size, height: particle.size }} className="fill-current" />
        </motion.span>
      ))}
    </span>
  );
}
