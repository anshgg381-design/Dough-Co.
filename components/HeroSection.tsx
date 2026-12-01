'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'motion/react';
import { siteConfig } from '@/data/siteConfig';
import { MENU_ITEMS, PIZZA_ITEMS } from '@/data/menu';
import { siteImages } from '@/data/images';
import { getLiveOpenStatus, type LiveOpenStatus } from '@/lib/hours';
import { EDITORIAL_EASE } from '@/components/MotionPrimitives';
import TicketButton from '@/components/TicketButton';

const HERO_STAGGER_CONTAINER: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.03,
    },
  },
};

const HERO_STAGGER_ITEM: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.58, ease: EDITORIAL_EASE },
  },
};

export default function HeroSection() {
  const heroStageRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [status, setStatus] = useState<LiveOpenStatus | null>(null);

  // Direct 1:1 scroll listeners (zero useSpring lag loops fighting native scroll inertia)
  const { scrollYProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end end'],
  });

  const { scrollYProgress: parallaxProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });

  // Left vertical scroll-progress rail tracking reveal across the 5 headline lines
  const railScaleY = useTransform(scrollYProgress, [0, 0.9], [0.22, 1]);

  // Line 2: "PIZZA, PASTA" — starts warm & readable, locks into full ink first
  const line2Opacity = useTransform(scrollYProgress, [0, 0.22], [0.68, 1]);
  const line2X = useTransform(scrollYProgress, [0, 0.22], [6, 0]);

  // Line 3: "TACOS" — previews as readable architectural silhouette, illuminates on scroll
  const line3Opacity = useTransform(scrollYProgress, [0.14, 0.4], [0.34, 1]);
  const line3X = useTransform(scrollYProgress, [0.14, 0.42], [12, 0]);

  // Line 4: "COFFEE, SHAKES, MOCKTAILS" — illuminates on scroll
  const line4Opacity = useTransform(scrollYProgress, [0.36, 0.64], [0.28, 1]);
  const line4X = useTransform(scrollYProgress, [0.36, 0.66], [14, 0]);

  // Line 5: "& MUCH MORE." — final warm gold reveal
  const line5Opacity = useTransform(scrollYProgress, [0.58, 0.86], [0.34, 1]);
  const line5X = useTransform(scrollYProgress, [0.58, 0.88], [14, 0]);

  // Multi-plane scroll-triggered parallax on the circular storefront medallion
  const medallionY = useTransform(parallaxProgress, [0, 1], [0, -34]);
  const medallionScale = useTransform(parallaxProgress, [0, 0.65, 1], [1, 1.04, 1.01]);
  const medallionRotate = useTransform(parallaxProgress, [0, 1], [0, 2]);

  // Counter-moving inner storefront photo inside the circular aperture for crisp optical depth
  const innerPhotoY = useTransform(parallaxProgress, [0, 1], [0, 20]);
  const innerPhotoScale = useTransform(parallaxProgress, [0, 1], [1, 1.1]);

  // Subtle counter-rotating hairline orbital ring
  const orbitalRingRotate = useTransform(parallaxProgress, [0, 1], [0, 56]);
  const orbitalRingScale = useTransform(parallaxProgress, [0, 1], [1, 1.04]);

  useEffect(() => {
    const syncStatus = () => setStatus(getLiveOpenStatus(new Date()));
    syncStatus();
    const timer = window.setInterval(syncStatus, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      ref={heroStageRef}
      aria-label="Dough & Co. hero"
      className="relative bg-[#F5F2EB] lg:h-[190vh] border-b border-[#0B0A09]"
    >
      {/* Desktop sticky editorial split-stage + balanced single-screen mobile hero */}
      <div className="relative lg:sticky lg:top-0 min-h-[100svh] lg:h-[100svh] flex flex-col justify-between overflow-hidden pt-[84px] lg:pt-[96px]">
        {/* Main Editorial Stage */}
        <motion.div
          variants={prefersReduced ? undefined : HERO_STAGGER_CONTAINER}
          initial={prefersReduced ? undefined : 'hidden'}
          animate={prefersReduced ? undefined : 'visible'}
          className="relative z-10 flex-1 mx-auto max-w-[1392px] w-full px-5 lg:px-6 flex flex-col lg:grid lg:grid-cols-12 items-center justify-center lg:gap-10 xl:gap-12 pb-[84px] md:pb-10 lg:pb-4"
        >
          {/* LEFT COLUMN (Desktop): Editorial 5-line progressive scroll reveal + CTAs + Live Status */}
          <div className="hidden lg:flex lg:col-span-7 flex-col items-start text-left">
            <motion.p
              variants={prefersReduced ? undefined : HERO_STAGGER_ITEM}
              className="font-script font-semibold text-[36px] xl:text-[42px] leading-none text-[#D99B00] mb-3 -rotate-[1.5deg] select-none"
            >
              Model Town, Panipat
            </motion.p>

            {/* 5-line display headline with delicate vertical gold scroll progress rail */}
            <motion.div
              variants={prefersReduced ? undefined : HERO_STAGGER_ITEM}
              className="relative pl-5 border-l border-[#0B0A09]/15"
            >
              <motion.span
                aria-hidden="true"
                style={
                  prefersReduced
                    ? undefined
                    : { scaleY: railScaleY, transformOrigin: '50% 0%' }
                }
                className="pointer-events-none absolute -left-[1.5px] top-0 bottom-0 w-[2px] bg-[#D99B00]"
              />

              <h1 className="font-display font-bold uppercase tracking-[-0.02em] leading-[0.94] text-[#0B0A09] select-none flex flex-col items-start gap-1">
                <span className="block text-[clamp(2.85rem,4.7vw,4.55rem)]">
                  ALL UNDER ONE ROOF.
                </span>

                <motion.span
                  style={
                    prefersReduced
                      ? undefined
                      : { x: line2X, opacity: line2Opacity }
                  }
                  className="block text-[clamp(2.4rem,3.95vw,3.85rem)] text-[#0B0A09]"
                >
                  PIZZA, PASTA
                </motion.span>

                <motion.span
                  style={
                    prefersReduced
                      ? undefined
                      : { x: line3X, opacity: line3Opacity }
                  }
                  className="block text-[clamp(2.4rem,3.95vw,3.85rem)] text-[#0B0A09]"
                >
                  TACOS
                </motion.span>

                <motion.span
                  style={
                    prefersReduced
                      ? undefined
                      : { x: line4X, opacity: line4Opacity }
                  }
                  className="block text-[clamp(1.95rem,3.2vw,3.15rem)] text-[#0B0A09]"
                >
                  COFFEE, SHAKES, MOCKTAILS
                </motion.span>

                <motion.span
                  style={
                    prefersReduced
                      ? undefined
                      : { x: line5X, opacity: line5Opacity }
                  }
                  className="block text-[clamp(1.8rem,2.85vw,2.8rem)] text-[#8C6200]"
                >
                  &amp; MUCH MORE.
                </motion.span>
              </h1>
            </motion.div>

            {/* Primary Actions */}
            <motion.div
              variants={prefersReduced ? undefined : HERO_STAGGER_ITEM}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <TicketButton href={siteConfig.links.zomato} external variant="ink">
                Order on Zomato
              </TicketButton>
              <TicketButton href="#reserve" variant="outline">
                Reserve a table
              </TicketButton>
              <Link
                href="/menu"
                className="group inline-flex items-center gap-1.5 px-2 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#0B0A09] transition-colors duration-200 hover:text-[#8C6200]"
              >
                <span className="border-b border-[#0B0A09]/40 pb-0.5 transition-colors group-hover:border-[#8C6200]">
                  Full menu
                </span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* Clean Unboxed Location & Live Status Metadata */}
            <motion.div
              variants={prefersReduced ? undefined : HERO_STAGGER_ITEM}
              className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] leading-snug text-[#46423D]"
            >
              <span>{siteConfig.address.oneLine}</span>
              <span aria-hidden="true" className="text-[#0B0A09]/30">
                ·
              </span>
              <span
                data-testid="live-open-status"
                className="font-semibold tabular-nums text-[#0B0A09]"
              >
                {status ? status.label : 'Open daily from 12:00 PM'}
              </span>
            </motion.div>
          </div>

          {/* MOBILE HEADLINE STACK (< lg) */}
          <motion.div
            variants={prefersReduced ? undefined : HERO_STAGGER_ITEM}
            className="flex lg:hidden relative z-10 text-center flex-col items-center"
          >
            <p className="font-script font-semibold text-[27px] leading-none text-[#D99B00] mb-1.5 -rotate-[1.5deg] select-none">
              Model Town, Panipat
            </p>

            <h1 className="font-display font-bold uppercase tracking-[-0.02em] leading-[1.06] text-[#0B0A09] select-none flex flex-col items-center gap-0.5">
              <span className="block text-[clamp(2.2rem,8.8vw,3.1rem)]">
                ALL UNDER ONE ROOF.
              </span>
              <span className="block text-[clamp(1.6rem,6.4vw,2.3rem)] text-[#0B0A09]/92">
                PIZZA, PASTA
              </span>
              <span className="block text-[clamp(1.6rem,6.4vw,2.3rem)] text-[#0B0A09]/92">
                TACOS
              </span>
              <span className="block text-[clamp(1.38rem,5.2vw,1.95rem)] text-[#0B0A09]/92">
                COFFEE, SHAKES, MOCKTAILS
              </span>
              <span className="block text-[clamp(1.28rem,4.8vw,1.75rem)] text-[#8C6200]">
                &amp; MUCH MORE.
              </span>
            </h1>
          </motion.div>

          {/* RIGHT COLUMN (Desktop) / CENTERPIECE (Mobile): Sculptural Circular Storefront Medallion */}
          <motion.div
            variants={prefersReduced ? undefined : HERO_STAGGER_ITEM}
            className="lg:col-span-5 flex flex-col items-center justify-center mt-6 sm:mt-7 lg:mt-0"
          >
            <motion.div
              data-testid="hero-round-parallax"
              style={
                prefersReduced
                  ? undefined
                  : { y: medallionY, scale: medallionScale, rotate: medallionRotate }
              }
              className="relative z-20 will-change-transform"
            >
              {/* Outer scroll-rotating hairline dashed orbital ring */}
              <motion.div
                aria-hidden="true"
                style={
                  prefersReduced
                    ? undefined
                    : { rotate: orbitalRingRotate, scale: orbitalRingScale }
                }
                className="pointer-events-none absolute -inset-3.5 sm:-inset-4 lg:-inset-5 rounded-full border border-dashed border-[#0B0A09]/25"
              >
                <span className="absolute -top-[3.5px] left-1/2 -translate-x-1/2 h-[7px] w-[7px] rounded-full bg-[#D99B00]" />
              </motion.div>

              {/* Secondary subtle architectural solid hairline ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1.5 sm:-inset-2 rounded-full border border-[#0B0A09]/12"
              />

              {/* Circular storefront aperture with hover scale & custom cursor */}
              <motion.div
                data-cursor="view"
                data-cursor-label="DOUGH & CO."
                whileHover={prefersReduced ? undefined : { scale: 1.028 }}
                transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                className="relative w-[224px] sm:w-[264px] lg:w-[376px] xl:w-[432px] aspect-square overflow-hidden rounded-full border-2 border-[#0B0A09] bg-[#161412] shadow-[0_28px_60px_rgba(11,10,9,0.2)] ring-4 ring-[#F5F2EB]"
              >
                {/* Counter-moving inner storefront layer creates subtle lens depth on scroll */}
                <motion.div
                  style={
                    prefersReduced
                      ? undefined
                      : { y: innerPhotoY, scale: innerPhotoScale }
                  }
                  className="relative w-full h-full will-change-transform"
                >
                  <Image
                    src={siteImages.heroStorefront}
                    alt="Dough & Co. Pizzeria and Taqueria storefront in Model Town, Panipat"
                    fill
                    priority
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    quality={85}
                    placeholder="blur"
                    sizes="(max-width: 640px) 260px, (max-width: 1024px) 320px, 460px"
                    referrerPolicy="no-referrer"
                    className="object-cover object-top"
                  />
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Quiet unboxed editorial caption beneath the medallion (desktop) */}
            <div className="hidden lg:flex items-center gap-3 mt-9 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#46423D] select-none">
              <span>Pizzeria</span>
              <span aria-hidden="true" className="text-[#D99B00]">
                ·
              </span>
              <span>Taqueria</span>
              <span aria-hidden="true" className="text-[#D99B00]">
                ·
              </span>
              <span>Coffee Bar</span>
            </div>
          </motion.div>

          {/* MOBILE CTAs & live location status (< lg) */}
          <motion.div
            variants={prefersReduced ? undefined : HERO_STAGGER_ITEM}
            className="lg:hidden relative z-30 mt-8 flex flex-col items-center text-center"
          >
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <TicketButton
                href={siteConfig.links.zomato}
                external
                variant="ink"
                className="px-5 py-2.5 text-[13px]"
              >
                Order on Zomato
              </TicketButton>
              <TicketButton
                href="#reserve"
                variant="outline"
                className="px-5 py-2.5 text-[13px]"
              >
                Reserve a table
              </TicketButton>
            </div>
            <p className="mt-3 text-[12px] leading-snug text-[#46423D] max-w-[34ch]">
              {siteConfig.address.oneLine}
            </p>
            <p
              data-testid="live-open-status-mobile"
              className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#0B0A09]"
            >
              {status ? status.label : 'Open daily from 12:00 PM'}
            </p>
          </motion.div>
        </motion.div>

        {/* Desktop architectural warm stone footer plinth strip: verified kitchen facts left, SCROLL cue right */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22, ease: EDITORIAL_EASE }}
          className="hidden lg:block relative z-20 border-t border-[#0B0A09]/15 bg-[#EAE4DA]"
        >
          <div className="mx-auto max-w-[1392px] px-6 py-4 flex items-center justify-between gap-6">
            <div className="flex items-center gap-5 text-[12px] font-semibold uppercase tracking-[0.12em] tabular-nums text-[#46423D]">
              <span className="text-[#0B0A09]">
                {MENU_ITEMS.length} Menu Items
              </span>
              <span aria-hidden="true" className="h-3.5 w-[1px] bg-[#0B0A09]/25" />
              <span>{PIZZA_ITEMS.length} Wood-Fired Pizzas</span>
              <span aria-hidden="true" className="h-3.5 w-[1px] bg-[#0B0A09]/25" />
              <span>
                Mon–Thu {siteConfig.hours.schedule[0].display} · Fri–Sun{' '}
                {siteConfig.hours.schedule[1].display}
              </span>
            </div>

            <a
              href="#menu-highlights"
              aria-label="Scroll to explore menu highlights"
              className="group inline-flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#0B0A09]"
            >
              <span>SCROLL</span>
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#0B0A09] bg-[#FFFFFF] text-[#0B0A09] transition-colors duration-300 group-hover:bg-[#0B0A09] group-hover:text-[#FFFFFF]">
                <ChevronDown className="w-4 h-4 motion-safe:animate-[dough-float_2.2s_ease-in-out_infinite]" />
              </span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
