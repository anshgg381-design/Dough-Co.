'use client';

import { useEffect, useRef } from 'react';

const SESSION_STORAGE_KEY = 'doughco_hero_intro_v2';
const FALLBACK_DURATION_MS = 2600;

function readCssDurationMs(element: HTMLElement): number {
  const raw = window
    .getComputedStyle(element)
    .getPropertyValue('--hero-intro-duration')
    .trim();

  if (raw.endsWith('ms')) {
    const ms = Number.parseFloat(raw);
    return Number.isFinite(ms) && ms > 0 ? ms : FALLBACK_DURATION_MS;
  }
  if (raw.endsWith('s')) {
    const seconds = Number.parseFloat(raw);
    return Number.isFinite(seconds) && seconds > 0
      ? seconds * 1000
      : FALLBACK_DURATION_MS;
  }
  return FALLBACK_DURATION_MS;
}

/**
 * HeroIntroAnimation — Subtle one-shot dough-toss landing mark for Dough & Co.
 *
 * - SSR renders the calm final resting mark with fixed dimensions (zero CLS, zero hydration mismatch).
 * - On the first visit per browser session (when prefers-reduced-motion is off), plays a single
 *   CSS transform/opacity dough toss with a soft flour-dust puff on landing, then gently settles the
 *   hero headline and CTAs without ever hiding text.
 * - Automatically reads --hero-intro-duration from CSS so timing stays synced in one place.
 * - Completely non-interactive (pointer-events-none) and easy to remove.
 */
export default function HeroIntroAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    // Respect reduced-motion preference immediately
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Play at most once per session; fail safely if sessionStorage is restricted
    let alreadyPlayed = false;
    try {
      alreadyPlayed = window.sessionStorage.getItem(SESSION_STORAGE_KEY) === '1';
      if (!alreadyPlayed) {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, '1');
      }
    } catch {
      alreadyPlayed = false;
    }

    if (alreadyPlayed) return;

    const heroSection = node.closest('section');
    const durationMs = readCssDurationMs(node);
    let rafId = 0;
    let doneTimer = 0;
    let observer: MutationObserver | null = null;
    let started = false;

    const startIntro = () => {
      if (started) return;
      started = true;
      observer?.disconnect();
      observer = null;

      // Trigger CSS keyframe animation on the next paint without causing a React re-render
      rafId = window.requestAnimationFrame(() => {
        node.setAttribute('data-hero-intro-state', 'playing');
        heroSection?.setAttribute('data-hero-intro', 'playing');
      });

      doneTimer = window.setTimeout(() => {
        node.setAttribute('data-hero-intro-state', 'done');
        heroSection?.removeAttribute('data-hero-intro');
      }, durationMs + 150);
    };

    const hasPreloader = Boolean(
      document.querySelector('[data-testid="dough-preloader"]'),
    );

    if (!hasPreloader) {
      startIntro();
    } else {
      observer = new MutationObserver(() => {
        if (!document.querySelector('[data-testid="dough-preloader"]')) {
          startIntro();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimer);
      heroSection?.removeAttribute('data-hero-intro');
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="hero-intro-animation"
      data-hero-intro-state="idle"
      className="pointer-events-none select-none mt-4 -mb-2 lg:mt-6 lg:-mb-6 flex items-center justify-center w-[108px] h-[48px] sm:w-[144px] sm:h-[60px] shrink-0"
    >
      <svg
        viewBox="0 0 144 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        {/* Subtle counter shadow that contracts while the dough rises */}
        <ellipse
          cx="72"
          cy="52"
          rx="30"
          ry="3.6"
          fill="var(--hero-intro-ink)"
          opacity="0.22"
          className="hero-intro-shadow"
        />

        {/* Delicate flour-dust puff particles (visible only during landing burst) */}
        <g className="hero-intro-puff-left" opacity="0">
          <circle cx="40" cy="46" r="2.6" fill="var(--hero-intro-gold)" />
          <circle cx="31" cy="41" r="1.7" fill="var(--hero-intro-accent)" />
          <circle
            cx="24"
            cy="47"
            r="1.3"
            fill="var(--hero-intro-muted)"
            className="hidden sm:inline"
          />
        </g>

        <g className="hero-intro-puff-right" opacity="0">
          <circle cx="104" cy="46" r="2.6" fill="var(--hero-intro-gold)" />
          <circle cx="113" cy="41" r="1.7" fill="var(--hero-intro-accent)" />
          <circle
            cx="120"
            cy="47"
            r="1.3"
            fill="var(--hero-intro-muted)"
            className="hidden sm:inline"
          />
        </g>

        <g className="hero-intro-puff-top" opacity="0">
          <circle cx="62" cy="37" r="1.6" fill="var(--hero-intro-gold)" />
          <circle cx="82" cy="37" r="1.6" fill="var(--hero-intro-accent)" />
        </g>

        {/* Flat artisanal Napoli dough disc that tosses, spins gently, and lands softly */}
        <g className="hero-intro-disc">
          <ellipse
            cx="72"
            cy="45"
            rx="31"
            ry="7.6"
            fill="var(--hero-intro-surface)"
            stroke="var(--hero-intro-ink)"
            strokeWidth="1.75"
          />
          <ellipse
            cx="72"
            cy="44.4"
            rx="22"
            ry="4"
            fill="var(--hero-intro-accent)"
            fillOpacity="0.3"
            stroke="var(--hero-intro-gold)"
            strokeWidth="1.15"
            strokeDasharray="4 3.2"
          />
          <path
            d="M55 45.2C61 43.7 83 43.7 89 45.2"
            stroke="var(--hero-intro-ink)"
            strokeOpacity="0.36"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>

        {/* Minimal resting side hairline accents for balanced editorial finish */}
        <line
          x1="10"
          y1="46"
          x2="26"
          y2="46"
          stroke="var(--hero-intro-ink)"
          strokeOpacity="0.2"
          strokeWidth="1"
          className="hidden sm:inline"
        />
        <line
          x1="118"
          y1="46"
          x2="134"
          y2="46"
          stroke="var(--hero-intro-ink)"
          strokeOpacity="0.2"
          strokeWidth="1"
          className="hidden sm:inline"
        />
      </svg>
    </div>
  );
}
