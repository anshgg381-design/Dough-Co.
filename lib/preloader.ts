export interface PreloaderStage {
  readonly index: number;
  readonly stepLabel: string;
  readonly headline: string;
  readonly subline: string;
  readonly minProgress: number;
  readonly vignette: 'dough-toss' | 'oven-fire' | 'coffee-pour';
}

/**
 * Total active choreography duration before curtain reveal (3.85s).
 * Combined with the 0.65s curtain lift, total loading sequence is ~4.5s
 * (squarely inside the 3-5 second window).
 */
export const PRELOADER_DURATION_MS = 3850;
export const PRELOADER_REDUCED_DURATION_MS = 650;

export const PRELOADER_STAGES: readonly PreloaderStage[] = [
  {
    index: 0,
    stepLabel: '01 / 03',
    headline: 'TOSSING THE DOUGH',
    subline: 'Wood-fired Napoli bases, stretched & tossed fresh to order',
    minProgress: 0,
    vignette: 'dough-toss',
  },
  {
    index: 1,
    stepLabel: '02 / 03',
    headline: 'FIRING THE OVEN',
    subline: '20 wood-fired pizzas, fresh pasta & bold Mexican tacos',
    minProgress: 34,
    vignette: 'oven-fire',
  },
  {
    index: 2,
    stepLabel: '03 / 03',
    headline: 'POURING THE ESPRESSO',
    subline: 'Pizzeria · Taqueria · Coffee Bar — Model Town, Panipat',
    minProgress: 68,
    vignette: 'coffee-pour',
  },
] as const;

export function computePreloaderProgress(
  elapsedMs: number,
  durationMs: number = PRELOADER_DURATION_MS
): number {
  if (durationMs <= 0) return 100;
  const clamped = Math.max(0, Math.min(elapsedMs, durationMs));
  // Smooth ease-in-out cubic curve so progress feels tactile and unhurried
  const t = clamped / durationMs;
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return Math.min(100, Math.round(eased * 100));
}

export function getPreloaderStage(progress: number): PreloaderStage {
  const clamped = Math.max(0, Math.min(100, progress));
  let current = PRELOADER_STAGES[0];
  for (const stage of PRELOADER_STAGES) {
    if (clamped >= stage.minProgress) {
      current = stage;
    }
  }
  return current;
}
