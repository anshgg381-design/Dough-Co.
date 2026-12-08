'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Flame, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { siteConfig } from '@/data/siteConfig';
import { siteImages } from '@/data/images';
import {
  computePreloaderProgress,
  getPreloaderStage,
  PRELOADER_DURATION_MS,
  PRELOADER_REDUCED_DURATION_MS,
} from '@/lib/preloader';
import { EDITORIAL_EASE } from '@/components/MotionPrimitives';
import KitchenVignette from '@/components/KitchenVignettes';

export default function DoughPreloader() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [instantSkip, setInstantSkip] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const params =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const shouldSkip =
      params?.get('autostart') === '1' || params?.get('skipIntro') === '1';

    if (shouldSkip) {
      const skipTimer = window.setTimeout(() => {
        setInstantSkip(true);
        setVisible(false);
      }, 0);
      return () => window.clearTimeout(skipTimer);
    }

    const duration = prefersReduced
      ? PRELOADER_REDUCED_DURATION_MS
      : PRELOADER_DURATION_MS;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let rafId = 0;
    let closeTimer = 0;
    const startTime = performance.now();

    // Safeguard ensures preloader always clears even if tab is backgrounded (RAF throttled)
    const hardDismissTimer = window.setTimeout(() => {
      setProgress(100);
      setVisible(false);
    }, duration + (prefersReduced ? 120 : 240));

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const nextProgress = computePreloaderProgress(elapsed, duration);
      setProgress((prev) => (prev === nextProgress ? prev : nextProgress));

      if (elapsed < duration) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
        closeTimer = window.setTimeout(() => {
          setVisible(false);
        }, prefersReduced ? 80 : 180);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(closeTimer);
      window.clearTimeout(hardDismissTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = '';
    }
  }, [visible]);

  const stage = getPreloaderStage(progress);
  const arcDegrees = Math.round((progress / 100) * 360);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="dough-preloader"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${siteConfig.name}`}
          data-testid="dough-preloader"
          data-stage={stage.index}
          data-progress={progress}
          initial={{ y: '0%' }}
          exit={
            instantSkip
              ? { opacity: 0, transition: { duration: 0.01 } }
              : prefersReduced
                ? { opacity: 0, transition: { duration: 0.25 } }
                : {
                    y: '-100%',
                    transition: { duration: 0.72, ease: EDITORIAL_EASE },
                  }
          }
          className="fixed inset-0 z-[120] flex flex-col justify-between bg-[#0B0A09] text-[#F5F2EB] border-b-2 border-[#F5C300] overflow-hidden print:hidden"
        >
          {/* Subtle wood-fired hearth radial warmth */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.35, scale: 0.9 }}
            animate={
              prefersReduced
                ? { opacity: 0.55 }
                : { opacity: [0.35, 0.72, 0.48], scale: [0.92, 1.06, 1] }
            }
            transition={{
              duration: 3.6,
              ease: 'easeInOut',
            }}
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(245, 195, 0, 0.16) 0%, rgba(217, 155, 0, 0.06) 32%, rgba(11, 10, 9, 0) 68%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Top bar: Location stamp & clean Skip action */}
          <div className="relative z-10 mx-auto w-full max-w-[1392px] px-5 lg:px-8 pt-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5F2EB]/70">
              <Flame className="w-3.5 h-3.5 text-[#F5C300] shrink-0" aria-hidden="true" />
              <span>Model Town, Panipat</span>
            </div>

            <button
              type="button"
              onClick={() => setVisible(false)}
              data-testid="skip-preloader-button"
              className="inline-flex items-center gap-1.5 border border-[#F5F2EB]/25 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5F2EB]/85 transition-colors duration-200 hover:border-[#F5C300] hover:text-[#F5C300] whitespace-nowrap"
            >
              <span>Skip</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Centerpiece: Wood-fired oven crest seal + live kitchen beat */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 text-center">
            {/* Circular seal with concentric dashed orbital ring & live gold oven-heat arc */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
              className="relative flex items-center justify-center w-[176px] h-[176px] sm:w-[208px] sm:h-[208px]"
            >
              {/* Slowly rotating outer dashed architectural ring */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-4 rounded-full border border-dashed border-[#F5C300]/35 ${
                  prefersReduced ? '' : 'animate-[dough-spin_18s_linear_infinite]'
                }`}
              />

              {/* Live conic-gradient oven-heat progress ring */}
              <div
                aria-hidden="true"
                style={{
                  background: `conic-gradient(#F5C300 ${arcDegrees}deg, rgba(245, 242, 235, 0.14) ${arcDegrees}deg)`,
                }}
                className="absolute inset-0 rounded-full p-[3px]"
              >
                <div className="h-full w-full rounded-full bg-[#0B0A09] p-3">
                  <motion.div
                    animate={
                      prefersReduced
                        ? undefined
                        : { scale: [1, 1.03, 1] }
                    }
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="relative h-full w-full overflow-hidden rounded-full border border-[#F5C300]/50 bg-[#FFFFFF] shadow-[0_0_45px_rgba(245,195,0,0.18)]"
                  >
                    <Image
                      src={siteImages.logoBadge}
                      alt={siteConfig.name}
                      fill
                      priority
                      loading="eager"
                      decoding="async"
                      sizes="200px"
                      placeholder="blur"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </motion.div>
                </div>
              </div>
            </motion.div>

            {/* Signature Dough & Co. lockup */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: EDITORIAL_EASE }}
              className="mt-8 flex flex-col items-center"
            >
              <span className="font-script font-semibold text-[30px] sm:text-[36px] leading-none text-[#F5C300] -rotate-[1.5deg] select-none">
                Pizzeria, Taqueria &amp; Coffee Bar
              </span>
              <p className="mt-1 font-display font-bold uppercase tracking-[0.04em] leading-none text-[clamp(2.5rem,6vw,4.25rem)] text-[#FFFFFF]">
                {siteConfig.name}
              </p>
            </motion.div>

            {/* Choreographed 3-step kitchen beat with live tossing dough, oven fire & espresso pour animation */}
            <div className="mt-6 min-h-[116px] flex flex-col items-center justify-start">
              <motion.div
                key={stage.headline}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                className="flex flex-col items-center"
              >
                <KitchenVignette
                  type={stage.vignette}
                  theme="dark"
                  size="md"
                  className="mb-1.5"
                />
                <p className="font-display text-[19px] sm:text-[22px] font-bold uppercase tracking-[0.14em] text-[#F5C300]">
                  {stage.headline}
                </p>
                <p className="mt-1 text-[13px] sm:text-[14px] text-[#F5F2EB]/75 max-w-[44ch]">
                  {stage.subline}
                </p>
              </motion.div>
            </div>
          </div>

          {/* Bottom architectural progress ledger */}
          <div className="relative z-10 mx-auto w-full max-w-[1392px] px-5 lg:px-8 pb-7">
            <div className="flex items-baseline justify-between gap-4 text-[12px] font-semibold uppercase tracking-[0.16em] tabular-nums">
              <span className="text-[#F5F2EB]/70">
                {stage.stepLabel}
                <span aria-hidden="true" className="mx-2 text-[#F5C300]">
                  ·
                </span>
                <span className="text-[#F5F2EB]">{stage.headline}</span>
              </span>
              <span className="font-display text-[22px] font-bold leading-none text-[#F5C300]">
                {String(progress).padStart(2, '0')}%
              </span>
            </div>

            <div className="mt-3 h-[2px] w-full bg-[#F5F2EB]/15 overflow-hidden">
              <div
                style={{
                  transform: `scaleX(${progress / 100})`,
                  transformOrigin: '0% 50%',
                }}
                className="h-full w-full bg-[#F5C300] will-change-transform"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
