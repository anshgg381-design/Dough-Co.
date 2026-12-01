'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp, ArrowUpRight, Download } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { siteConfig } from '@/data/siteConfig';
import { siteImages } from '@/data/images';
import { EDITORIAL_EASE, RevealBlock } from '@/components/MotionPrimitives';

interface SiteFooterProps {
  isSubpage?: boolean;
}

const EXPLORE_LINKS = [
  { label: 'Full menu', href: '/menu' },
  { label: 'Best dishes', href: '#featured-dishes' },
  { label: 'Half & Half builder', href: '#half-and-half' },
  { label: 'Our space', href: '#our-space' },
] as const;

const VISIT_LINKS = [
  { label: 'Guest reviews', href: '#reviews' },
  { label: 'Instagram feed', href: '#instagram' },
  { label: 'Reserve a table', href: '#reserve' },
  { label: 'Visit & hours', href: '#visit' },
] as const;

const CONNECT_LINKS = [
  { label: 'Order on Zomato', href: siteConfig.links.zomato },
  { label: 'Google Maps', href: siteConfig.links.maps },
  { label: siteConfig.instagram.handle, href: siteConfig.links.instagram },
  { label: siteConfig.phone.display, href: siteConfig.phone.href, internal: true },
] as const;

export default function SiteFooter({ isSubpage = false }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const prefersReduced = useReducedMotion();

  const resolveHref = (href: string) =>
    isSubpage && href.startsWith('#') ? `/${href}` : href;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer className="bg-[#0B0A09] text-[#FFFFFF] border-t border-[#0B0A09] pt-16 lg:pt-20 pb-24 md:pb-12 print:hidden">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        {/* Top architectural brand & location summary */}
        <div className="pb-12 border-b border-[#FFFFFF]/15 flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
            >
              <Link
                href="/"
                aria-label={`${siteConfig.name} home`}
                className="inline-block rounded-full overflow-hidden border border-[#FFFFFF]/30 bg-[#FFFFFF]"
              >
                <motion.span
                  whileHover={prefersReduced ? undefined : { scale: 1.07, rotate: 6 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  className="relative block w-[68px] h-[68px]"
                >
                  <Image
                    src={siteImages.logoBadge}
                    alt={siteConfig.name}
                    fill
                    sizes="72px"
                    loading="eager"
                    decoding="async"
                    placeholder="blur"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </motion.span>
              </Link>
            </motion.div>

            <div>
              <p className="font-script text-[26px] leading-none text-[#F5C300]">
                Model Town, Panipat
              </p>
              <p className="mt-1 font-display text-[26px] sm:text-[30px] font-bold uppercase tracking-[-0.01em] leading-none text-[#FFFFFF]">
                {siteConfig.name}
              </p>
              <p className="mt-1.5 text-[13px] text-[#FFFFFF]/70 max-w-[44ch]">
                {siteConfig.address.oneLine}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5 text-[13px] tabular-nums text-[#FFFFFF]/80">
            <div className="text-center lg:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F5C300]">
                Opening Hours
              </p>
              <p className="mt-1">
                Mon–Thu {siteConfig.hours.schedule[0].display} · Fri–Sun{' '}
                {siteConfig.hours.schedule[1].display}
              </p>
            </div>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group inline-flex items-center gap-2 border border-[#FFFFFF]/30 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors duration-200 hover:border-[#F5C300] hover:bg-[#F5C300] hover:text-[#0B0A09] whitespace-nowrap shrink-0"
            >
              <span>Top</span>
              <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Three architectural columns with zero dead links */}
        <nav
          aria-label="Footer navigation"
          className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-10 lg:gap-12 text-center sm:text-left"
        >
          <RevealBlock delay={0.04}>
            <h2 className="font-display text-[17px] font-bold uppercase tracking-[0.14em] text-[#F5C300]">
              EXPLORE
            </h2>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((item) => {
                const href = resolveHref(item.href);
                const cls =
                  'inline-block text-[14px] text-[#FFFFFF]/85 transition-all duration-200 hover:text-[#F5C300] hover:translate-x-[2px]';
                return (
                  <li key={item.href}>
                    {item.href.startsWith('/') ? (
                      <Link href={href} className={cls}>
                        {item.label}
                      </Link>
                    ) : (
                      <a href={href} className={cls}>
                        {item.label}
                      </a>
                    )}
                  </li>
                );
              })}
              <li>
                <a
                  href={siteConfig.links.menuPdf}
                  download={siteConfig.links.menuPdfFilename}
                  data-testid="footer-download-menu-pdf"
                  className="inline-flex items-center gap-1.5 text-[14px] text-[#F5C300] transition-all duration-200 hover:text-[#FFFFFF] hover:translate-x-[2px]"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Download menu (PDF)</span>
                </a>
              </li>
            </ul>
          </RevealBlock>

          <RevealBlock delay={0.1}>
            <h2 className="font-display text-[17px] font-bold uppercase tracking-[0.14em] text-[#F5C300]">
              DINING
            </h2>
            <ul className="mt-4 space-y-2.5">
              {VISIT_LINKS.map((item) => {
                const href = resolveHref(item.href);
                const cls =
                  'inline-block text-[14px] text-[#FFFFFF]/85 transition-all duration-200 hover:text-[#F5C300] hover:translate-x-[2px]';
                return (
                  <li key={item.href}>
                    <a href={href} className={cls}>
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </RevealBlock>

          <RevealBlock delay={0.16}>
            <h2 className="font-display text-[17px] font-bold uppercase tracking-[0.14em] text-[#F5C300]">
              CONNECT
            </h2>
            <ul className="mt-4 space-y-2.5">
              {CONNECT_LINKS.map((item) => (
                <li key={item.href}>
                  {'internal' in item && item.internal ? (
                    <a
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-[14px] tabular-nums text-[#FFFFFF]/85 transition-all duration-200 hover:text-[#F5C300] hover:translate-x-[2px]"
                    >
                      <span>{item.label}</span>
                    </a>
                  ) : (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 text-[14px] text-[#FFFFFF]/85 transition-all duration-200 hover:text-[#F5C300] hover:translate-x-[2px]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-hover:opacity-100" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </RevealBlock>
        </nav>

        <div className="mt-14 pt-6 border-t border-[#FFFFFF]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#FFFFFF]/65 tabular-nums">
          <p>
            © {year} {siteConfig.name} All rights reserved.
          </p>
          <p>{siteConfig.descriptor}</p>
        </div>
      </div>
    </footer>
  );
}
