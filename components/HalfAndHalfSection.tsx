'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowLeftRight, ArrowUpRight, Shuffle } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { PIZZA_ITEMS, type DietaryType } from '@/data/menu';
import { siteImages } from '@/data/images';
import { siteConfig } from '@/data/siteConfig';
import { buildWhatsAppHalfAndHalfUrl } from '@/lib/hours';
import { formatINR } from '@/lib/menu-utils';
import {
  ArchitecturalRule,
  EDITORIAL_EASE,
  ParallaxFrame,
  RevealBlock,
  ScriptOverlapHeading,
} from '@/components/MotionPrimitives';
import TicketButton from '@/components/TicketButton';

function DietaryTag({ type }: { type: DietaryType }) {
  const isVeg = type === 'veg';
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFFFFF]/80">
      <span
        aria-hidden="true"
        className={`inline-flex h-[12px] w-[12px] items-center justify-center border ${
          isVeg ? 'border-[#54C47C]' : 'border-[#E86C5F]'
        }`}
      >
        <span
          className={`h-[5px] w-[5px] rounded-full ${
            isVeg ? 'bg-[#54C47C]' : 'bg-[#E86C5F]'
          }`}
        />
      </span>
      <span>{isVeg ? 'Veg' : 'Non-Veg'}</span>
    </span>
  );
}

export default function HalfAndHalfSection() {
  const prefersReduced = useReducedMotion();
  const [leftId, setLeftId] = useState<string>(
    PIZZA_ITEMS.find((p) => p.id === 'burrata-margherita-pizza')?.id ??
      PIZZA_ITEMS[0].id
  );
  const [rightId, setRightId] = useState<string>(
    PIZZA_ITEMS.find((p) => p.id === 'chipotle-paneer-pizza')?.id ??
      PIZZA_ITEMS[1]?.id ??
      PIZZA_ITEMS[0].id
  );

  const leftPizza = useMemo(
    () => PIZZA_ITEMS.find((p) => p.id === leftId) ?? PIZZA_ITEMS[0],
    [leftId]
  );
  const rightPizza = useMemo(
    () => PIZZA_ITEMS.find((p) => p.id === rightId) ?? PIZZA_ITEMS[1] ?? PIZZA_ITEMS[0],
    [rightId]
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppHalfAndHalfUrl(leftPizza.name, rightPizza.name),
    [leftPizza.name, rightPizza.name]
  );

  const handleSwap = () => {
    setLeftId(rightPizza.id);
    setRightId(leftPizza.id);
  };

  const handleSurprise = () => {
    if (PIZZA_ITEMS.length < 2) return;
    const nextLeftIdx = (PIZZA_ITEMS.findIndex((p) => p.id === leftId) + 3) % PIZZA_ITEMS.length;
    let nextRightIdx = (PIZZA_ITEMS.findIndex((p) => p.id === rightId) + 7) % PIZZA_ITEMS.length;
    if (nextRightIdx === nextLeftIdx) {
      nextRightIdx = (nextRightIdx + 1) % PIZZA_ITEMS.length;
    }
    setLeftId(PIZZA_ITEMS[nextLeftIdx].id);
    setRightId(PIZZA_ITEMS[nextRightIdx].id);
  };

  return (
    <section
      id="half-and-half"
      aria-labelledby="half-and-half-heading"
      data-testid="half-and-half-section"
      className="relative overflow-hidden border-t border-[#0B0A09] bg-[#0B0A09] text-[#FFFFFF] scroll-mt-[84px]"
    >
      {/* Full-bleed dark wood-fired photography with scroll-scrubbed parallax */}
      <div className="absolute inset-0">
        <ParallaxFrame
          className="w-full h-full"
          scaleRange={[1.18, 1.06]}
          yRange={[-34, 34]}
        >
          <Image
            src={siteImages.heroPizza}
            alt="Wood-fired Napoli pizza at Dough & Co. available as Half & Half"
            fill
            loading="eager"
            decoding="async"
            quality={78}
            sizes="100vw"
            placeholder="blur"
            referrerPolicy="no-referrer"
            className="object-cover object-center"
          />
        </ParallaxFrame>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0B0A09]/78 via-[#0B0A09]/72 to-[#0B0A09]/88"
        />
      </div>

      {/* Editorial Half & Half heading + Interactive 2-Half Pizza Builder */}
      <div className="relative z-10 mx-auto max-w-[1160px] px-5 lg:px-8 py-[84px] lg:py-[124px]">
        <div className="text-center flex flex-col items-center">
          <ScriptOverlapHeading
            id="half-and-half-heading"
            script="Two flavours, one pie"
            title="HALF & HALF"
            align="center"
            dark
          />

          <div className="mx-auto mt-6 w-20">
            <ArchitecturalRule className="bg-[#F5C300]" delay={0.12} />
          </div>

          <RevealBlock delay={0.08} className="mt-5">
            <p className="max-w-[52ch] text-[15px] sm:text-[17px] leading-relaxed text-[#FFFFFF]/88">
              Pair any two pizzas from our {PIZZA_ITEMS.length}-pizza menu side by
              side on a single wood-fired base. Pick your halves below — final
              price confirmed at order.
            </p>
          </RevealBlock>
        </div>

        {/* Interactive Split Pizza Builder */}
        <RevealBlock delay={0.12} className="mt-10 lg:mt-12">
          <div
            data-testid="half-and-half-builder"
            className="border border-[#FFFFFF]/25 bg-[#0B0A09]/82 backdrop-blur-sm"
          >
            {/* Top toolbar */}
            <div className="px-5 py-4 sm:px-7 border-b border-[#FFFFFF]/15 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5C300]">
                Interactive Half &amp; Half Pairing · {PIZZA_ITEMS.length} Wood-Fired Pizzas
              </p>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap left and right pizza halves"
                  className="inline-flex items-center gap-1.5 border border-[#FFFFFF]/30 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors duration-200 hover:border-[#F5C300] hover:text-[#F5C300]"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Swap</span>
                </button>
                <button
                  type="button"
                  onClick={handleSurprise}
                  data-testid="half-and-half-shuffle"
                  className="inline-flex items-center gap-1.5 border border-[#FFFFFF]/30 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors duration-200 hover:border-[#F5C300] hover:text-[#F5C300]"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Try another pair</span>
                </button>
              </div>
            </div>

            {/* Two Halves Selector Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#FFFFFF]/15">
              {/* Left Half */}
              <div className="p-5 sm:p-7 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <label
                      htmlFor="half-left-select"
                      className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5C300]"
                    >
                      01. Left Half
                    </label>
                    <DietaryTag type={leftPizza.dietary} />
                  </div>

                  <select
                    id="half-left-select"
                    value={leftPizza.id}
                    onChange={(e) => setLeftId(e.target.value)}
                    className="w-full rounded-none border border-[#FFFFFF]/35 bg-[#161412] px-4 py-3 text-[15px] font-medium text-[#FFFFFF] transition-colors focus:border-[#F5C300] focus:outline-none focus:ring-2 focus:ring-[#F5C300]"
                  >
                    {PIZZA_ITEMS.map((pizza) => (
                      <option key={pizza.id} value={pizza.id}>
                        {pizza.name} ({pizza.dietary === 'veg' ? 'Veg' : 'Non-Veg'}) —{' '}
                        {formatINR(pizza.price)}
                      </option>
                    ))}
                  </select>

                  <motion.div
                    key={leftPizza.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="mt-4"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-[22px] sm:text-[26px] font-bold uppercase tracking-[-0.01em] text-[#FFFFFF]">
                        {leftPizza.name}
                      </h3>
                      <span className="text-[15px] font-semibold tabular-nums text-[#F5C300] shrink-0">
                        {formatINR(leftPizza.price)} whole
                      </span>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#FFFFFF]/75">
                      {leftPizza.description}
                    </p>
                  </motion.div>
                </div>
              </div>

              {/* Right Half */}
              <div className="p-5 sm:p-7 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <label
                      htmlFor="half-right-select"
                      className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5C300]"
                    >
                      02. Right Half
                    </label>
                    <DietaryTag type={rightPizza.dietary} />
                  </div>

                  <select
                    id="half-right-select"
                    value={rightPizza.id}
                    onChange={(e) => setRightId(e.target.value)}
                    className="w-full rounded-none border border-[#FFFFFF]/35 bg-[#161412] px-4 py-3 text-[15px] font-medium text-[#FFFFFF] transition-colors focus:border-[#F5C300] focus:outline-none focus:ring-2 focus:ring-[#F5C300]"
                  >
                    {PIZZA_ITEMS.map((pizza) => (
                      <option key={pizza.id} value={pizza.id}>
                        {pizza.name} ({pizza.dietary === 'veg' ? 'Veg' : 'Non-Veg'}) —{' '}
                        {formatINR(pizza.price)}
                      </option>
                    ))}
                  </select>

                  <motion.div
                    key={rightPizza.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="mt-4"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-[22px] sm:text-[26px] font-bold uppercase tracking-[-0.01em] text-[#FFFFFF]">
                        {rightPizza.name}
                      </h3>
                      <span className="text-[15px] font-semibold tabular-nums text-[#F5C300] shrink-0">
                        {formatINR(rightPizza.price)} whole
                      </span>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#FFFFFF]/75">
                      {rightPizza.description}
                    </p>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Summary & Action Bar */}
            <div className="px-5 py-5 sm:px-7 border-t border-[#FFFFFF]/15 bg-[#12100E] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFFFFF]/65">
                  Your Custom Pie
                </p>
                <p
                  data-testid="half-and-half-summary"
                  className="mt-1 text-[16px] sm:text-[17px] font-semibold text-[#FFFFFF]"
                >
                  {leftPizza.name}{' '}
                  <span className="text-[#F5C300] px-1">+</span>{' '}
                  {rightPizza.name}
                </p>
                <p className="mt-0.5 text-[12px] text-[#FFFFFF]/65">
                  Final price confirmed at order. Available for dine-in and takeaway.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="half-and-half-whatsapp"
                  className="group inline-flex items-center justify-center gap-2 border border-[#F5C300] bg-[#F5C300] px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#0B0A09] transition-colors duration-200 hover:bg-[#FFFFFF] hover:border-[#FFFFFF] whitespace-nowrap shrink-0"
                >
                  <span>Request pair on WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                </a>
                <TicketButton
                  href="/menu?category=pizzas"
                  variant="light"
                  className="px-5 py-3 text-[13px]"
                >
                  All {PIZZA_ITEMS.length} pizzas
                </TicketButton>
                <a
                  href={siteConfig.links.zomato}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#FFFFFF]/80 underline underline-offset-4 transition-colors hover:text-[#F5C300] whitespace-nowrap"
                >
                  <span>Order on Zomato</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
