'use client';

import { motion, useReducedMotion } from 'motion/react';

export type KitchenVignetteType =
  | 'dough-toss'
  | 'oven-fire'
  | 'coffee-pour'
  | 'pasta-steam';

interface KitchenVignetteProps {
  type: KitchenVignetteType;
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_DIMENSIONS = {
  sm: { box: 'w-8 h-8', scale: 0.72 },
  md: { box: 'w-12 h-12', scale: 1 },
  lg: { box: 'w-16 h-16', scale: 1.22 },
} as const;

/**
 * Subtle GPU-composited culinary motion vignettes tailored to Dough & Co.:
 * tossing Napoli dough, wood-fired oven embers, pouring espresso with crema & steam,
 * and rising aroma ribbons over fresh pasta.
 */
export default function KitchenVignette({
  type,
  theme = 'light',
  size = 'md',
  className = '',
}: KitchenVignetteProps) {
  const prefersReduced = useReducedMotion();
  const ink = theme === 'dark' ? '#F5F2EB' : '#0B0A09';
  const gold = theme === 'dark' ? '#F5C300' : '#D99B00';
  const muted =
    theme === 'dark' ? 'rgba(245, 242, 235, 0.25)' : 'rgba(11, 10, 9, 0.2)';
  const { box, scale } = SIZE_DIMENSIONS[size];

  return (
    <span
      aria-hidden="true"
      data-testid={`kitchen-vignette-${type}`}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${box} ${className}`}
    >
      <span
        style={{ transform: `scale(${scale})` }}
        className="relative inline-flex w-12 h-12 items-center justify-center"
      >
        {type === 'dough-toss' && (
          <span className="relative flex w-12 h-12 flex-col items-center justify-end pb-1.5 [perspective:140px]">
            {/* Flour dust puffs drifting lightly during toss */}
            {!prefersReduced &&
              [-11, 0, 11].map((dx, i) => (
                <motion.span
                  key={dx}
                  animate={{
                    y: [-2, -16 - i * 2, -20],
                    x: [dx * 0.4, dx, dx * 1.3],
                    opacity: [0, 0.7, 0],
                    scale: [0.6, 1, 0.4],
                  }}
                  transition={{
                    duration: 2.6,
                    delay: i * 0.22,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{ backgroundColor: gold }}
                  className="pointer-events-none absolute bottom-4 h-[2.5px] w-[2.5px] rounded-full will-change-transform"
                />
              ))}

            {/* Tossing & stretching Napoli dough disc */}
            <motion.span
              animate={
                prefersReduced
                  ? { y: -4, rotateX: 48 }
                  : {
                      y: [3, -15, -17, 3],
                      rotateX: [58, 26, 32, 58],
                      rotateZ: [0, 175, 210, 360],
                      scaleX: [1.08, 1.18, 1.12, 1.08],
                      scaleY: [0.92, 1.06, 1.02, 0.92],
                    }
              }
              transition={{
                duration: 2.6,
                repeat: Infinity,
                times: [0, 0.44, 0.56, 1],
                ease: [0.25, 0.85, 0.35, 1],
              }}
              style={{
                borderColor: ink,
                background:
                  theme === 'dark'
                    ? 'radial-gradient(circle at 38% 35%, rgba(245,195,0,0.42), rgba(245,242,235,0.14) 70%)'
                    : 'radial-gradient(circle at 38% 35%, rgba(217,155,0,0.34), rgba(245,242,235,0.95) 72%)',
              }}
              className="relative h-7 w-7 rounded-full border-[1.75px] will-change-transform"
            >
              <span
                style={{ borderColor: gold }}
                className="absolute inset-[3px] rounded-full border border-dashed opacity-75"
              />
            </motion.span>

            {/* Ground shadow reacting to toss height */}
            <motion.span
              animate={
                prefersReduced
                  ? { scaleX: 1, opacity: 0.4 }
                  : {
                      scaleX: [1.05, 0.52, 0.5, 1.05],
                      opacity: [0.45, 0.16, 0.15, 0.45],
                    }
              }
              transition={{
                duration: 2.6,
                repeat: Infinity,
                times: [0, 0.44, 0.56, 1],
                ease: [0.25, 0.85, 0.35, 1],
              }}
              style={{ backgroundColor: muted }}
              className="mt-1 h-[2.5px] w-7 rounded-full will-change-transform"
            />
          </span>
        )}

        {type === 'coffee-pour' && (
          <span className="relative flex w-12 h-12 flex-col items-center justify-end pb-1.5">
            {/* Espresso group-head spout */}
            <span
              style={{ backgroundColor: ink }}
              className="absolute top-1.5 h-[2px] w-5"
            />
            <span
              style={{ backgroundColor: ink }}
              className="absolute top-[7px] h-[3px] w-[3px]"
            />

            {/* Slender golden espresso pour stream */}
            <motion.span
              animate={
                prefersReduced
                  ? { scaleY: 1, opacity: 0.7 }
                  : {
                      scaleY: [0, 1, 1, 0],
                      opacity: [0.3, 1, 0.95, 0],
                    }
              }
              transition={{
                duration: 2.8,
                repeat: Infinity,
                times: [0, 0.22, 0.72, 1],
                ease: 'easeInOut',
              }}
              style={{
                backgroundColor: gold,
                transformOrigin: '50% 0%',
              }}
              className="absolute top-[10px] h-[16px] w-[2px] rounded-full will-change-transform"
            />

            {/* Gentle rising espresso steam wisps */}
            {!prefersReduced &&
              [-6, 6].map((offsetX, idx) => (
                <motion.span
                  key={offsetX}
                  animate={{
                    y: [0, -9, -14],
                    x: [offsetX, offsetX + (idx === 0 ? -1.5 : 1.5), offsetX],
                    opacity: [0, 0.55, 0],
                  }}
                  transition={{
                    duration: 2.4,
                    delay: 0.6 + idx * 0.55,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{ backgroundColor: ink }}
                  className="pointer-events-none absolute bottom-[22px] h-2.5 w-[1.5px] rounded-full will-change-transform"
                />
              ))}

            {/* Architectural espresso cup silhouette with rising crema fill */}
            <span className="relative flex items-center">
              <span
                style={{ borderColor: ink }}
                className="relative h-5 w-6 overflow-hidden rounded-b-full border-[1.75px] border-t-0"
              >
                <motion.span
                  animate={
                    prefersReduced
                      ? { scaleY: 0.65 }
                      : { scaleY: [0.22, 0.82, 0.82, 0.22] }
                  }
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    times: [0, 0.68, 0.86, 1],
                    ease: 'easeInOut',
                  }}
                  style={{
                    backgroundColor: gold,
                    transformOrigin: '50% 100%',
                  }}
                  className="absolute inset-x-0 bottom-0 h-full opacity-80 will-change-transform"
                />
              </span>
              {/* Minimal cup handle */}
              <span
                style={{ borderColor: ink }}
                className="-ml-[1.5px] -mt-1 h-2.5 w-2 rounded-r-full border-[1.5px] border-l-0"
              />
            </span>

            {/* Saucer baseline */}
            <span
              style={{ backgroundColor: ink }}
              className="mt-[2px] h-[1.5px] w-7 opacity-65"
            />
          </span>
        )}

        {type === 'oven-fire' && (
          <span className="relative flex w-12 h-12 flex-col items-center justify-end pb-1.5">
            {/* Rising wood-fired embers drifting above dome */}
            {!prefersReduced &&
              [-7, 1, 8].map((dx, i) => (
                <motion.span
                  key={dx}
                  animate={{
                    y: [2, -13 - i * 2, -18],
                    x: [dx * 0.5, dx, dx * 0.8],
                    opacity: [0, 0.85, 0],
                    scale: [0.6, 1.1, 0.4],
                  }}
                  transition={{
                    duration: 2.2,
                    delay: i * 0.45,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{ backgroundColor: gold }}
                  className="pointer-events-none absolute bottom-5 h-[2.5px] w-[2.5px] rounded-full will-change-transform"
                />
              ))}

            {/* Wood-fired brick dome arch */}
            <span
              style={{ borderColor: ink }}
              className="relative flex h-6 w-8 items-end justify-center overflow-hidden rounded-t-full border-[1.75px] border-b-0"
            >
              {/* Warm internal hearth glow */}
              <motion.span
                animate={
                  prefersReduced
                    ? { opacity: 0.65, scale: 1 }
                    : { opacity: [0.45, 0.9, 0.55], scale: [0.88, 1.08, 0.92] }
                }
                transition={{
                  duration: 2.1,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{
                  background: `radial-gradient(circle at 50% 100%, ${gold}, transparent 72%)`,
                }}
                className="absolute inset-0 will-change-transform"
              />

              {/* Three subtle rising flame tongues */}
              <span className="relative z-10 flex items-end gap-[3px] pb-[1px]">
                {[8, 11, 7].map((h, i) => (
                  <motion.span
                    key={i}
                    animate={
                      prefersReduced
                        ? { scaleY: 1 }
                        : { scaleY: [0.65, 1.18, 0.78, 1.05, 0.65] }
                    }
                    transition={{
                      duration: 1.7 + i * 0.25,
                      delay: i * 0.18,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      height: `${h}px`,
                      backgroundColor: gold,
                      transformOrigin: '50% 100%',
                    }}
                    className="w-[3px] rounded-t-full will-change-transform"
                  />
                ))}
              </span>
            </span>

            {/* Stone hearth floor */}
            <span
              style={{ backgroundColor: ink }}
              className="h-[2px] w-9"
            />
          </span>
        )}

        {type === 'pasta-steam' && (
          <span className="relative flex w-12 h-12 flex-col items-center justify-end pb-1.5">
            {/* Three delicate rising aroma ribbons */}
            <span className="flex items-end gap-2 mb-1">
              {[0, 1, 2].map((idx) => (
                <motion.span
                  key={idx}
                  animate={
                    prefersReduced
                      ? { opacity: 0.55, y: 0 }
                      : {
                          y: [4, -7, -11],
                          x: [0, idx % 2 === 0 ? 2 : -2, 0],
                          opacity: [0, 0.75, 0],
                          scaleY: [0.7, 1.15, 0.85],
                        }
                  }
                  transition={{
                    duration: 2.3,
                    delay: idx * 0.42,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ backgroundColor: gold }}
                  className="h-3.5 w-[1.75px] rounded-full will-change-transform"
                />
              ))}
            </span>

            {/* Wide shallow pasta bowl */}
            <span
              style={{ borderColor: ink }}
              className="relative h-4 w-8 overflow-hidden rounded-b-full border-[1.75px] border-t-0"
            >
              <span
                style={{ backgroundColor: gold }}
                className="absolute inset-x-1 top-0 h-[2px] rounded-full opacity-80"
              />
            </span>
            <span
              style={{ backgroundColor: ink }}
              className="mt-[2px] h-[1.5px] w-5 opacity-60"
            />
          </span>
        )}
      </span>
    </span>
  );
}
