import { getLiveOpenStatus } from '../lib/hours.js';
import { iconSvg } from '../lib/icons.js';

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Shared chrome controller for all static pages (index.html, menu.html, 404.html).
 * Handles scroll progress bar, Maps quota banner, architectural header + scroll-spy +
 * mobile drawer, scroll reveal observer, parallax frames, footer back-to-top,
 * and desktop architectural custom cursor.
 */
export function initChrome({ page = 'home', solidHeader = false } = {}) {
  const reduced = prefersReducedMotion();

  initMapsQuotaBanner();
  initScrollProgressBar(reduced);
  initSiteHeader({ page, solidHeader });
  initSiteFooter(reduced);
  initRevealObserver(reduced);
  initParallaxFrames(reduced);
  initCustomCursor(reduced);
}

function initMapsQuotaBanner() {
  const banner = document.getElementById('maps-quota-banner');
  if (!banner) return;

  const showBanner = () => {
    banner.classList.remove('hidden');
  };

  window.addEventListener('gmp-quota-exceeded', showBanner);

  const prevAuthFailure = window.gm_authFailure;
  window.gm_authFailure = () => {
    showBanner();
    if (typeof prevAuthFailure === 'function') prevAuthFailure();
  };
}

function initScrollProgressBar(reduced) {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar || reduced) return;

  let rafId = 0;
  const update = () => {
    rafId = 0;
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const progress =
      scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    bar.style.transform = `scaleX(${progress})`;
  };

  const onScroll = () => {
    if (rafId === 0) rafId = window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

function initSiteHeader({ page, solidHeader }) {
  const header = document.querySelector('[data-testid="site-header"]');
  if (!header) return;

  const menuToggle = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const drawerStatus = document.getElementById('mobile-drawer-status');
  const navLinks = Array.from(header.querySelectorAll('.site-header__link'));

  // Sync live Asia/Kolkata open status inside mobile drawer
  const syncDrawerStatus = () => {
    if (!drawerStatus) return;
    drawerStatus.textContent = getLiveOpenStatus(new Date()).label;
  };
  syncDrawerStatus();
  window.setInterval(syncDrawerStatus, 60_000);

  // Mobile drawer open/close
  let mobileOpen = false;
  const setMobileOpen = (next) => {
    mobileOpen = next;
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', next ? 'true' : 'false');
      menuToggle.setAttribute(
        'aria-label',
        next ? 'Close navigation menu' : 'Open navigation menu'
      );
      menuToggle.innerHTML = iconSvg(next ? 'x' : 'menu', 'icon-md');
    }
    if (drawer) {
      drawer.classList.toggle('hidden', !next);
    }
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', () => setMobileOpen(!mobileOpen));
  }

  if (drawer) {
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileOpen(false));
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileOpen) setMobileOpen(false);
  });

  if (solidHeader) {
    header.setAttribute('data-scrolled', 'true');
  }

  // Highlight Menu tab on menu page
  if (page === 'menu') {
    navLinks.forEach((link) => {
      const target = link.getAttribute('data-nav-key');
      if (target === 'menu') {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  if (solidHeader || page !== 'home') return;

  // Compact scroll state + accurate viewport-relative scroll-spy on homepage
  let rafId = 0;
  const sectionIds = ['half-and-half', 'our-space', 'reserve', 'visit'];

  const updateScrollState = () => {
    rafId = 0;
    const isScrolled = window.scrollY > 24;
    header.setAttribute('data-scrolled', isScrolled ? 'true' : 'false');

    let activeHash = '';
    if (window.scrollY > 240) {
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 180) {
          activeHash = `#${id}`;
        }
      }
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      const isActive = activeHash !== '' && href === activeHash;
      link.classList.toggle('is-active', isActive);
    });
  };

  const onScroll = () => {
    if (rafId === 0) rafId = window.requestAnimationFrame(updateScrollState);
  };

  updateScrollState();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initSiteFooter(reduced) {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const topBtn = document.getElementById('footer-back-to-top');
  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }
}

export function initRevealObserver(reduced = prefersReducedMotion()) {
  const targets = Array.from(
    document.querySelectorAll('.reveal-on-scroll, .reveal-rule')
  );
  if (targets.length === 0) return;

  if (reduced || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-reveal-delay');
          if (delay) {
            entry.target.style.transitionDelay = `${delay}ms`;
          }
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -30px 0px', threshold: 0.05 }
  );

  targets.forEach((el) => {
    if (!el.classList.contains('is-revealed')) {
      observer.observe(el);
    }
  });
}

export function initParallaxFrames(reduced = prefersReducedMotion()) {
  const frames = Array.from(document.querySelectorAll('[data-parallax-y]'));
  if (frames.length === 0) return;

  if (reduced) {
    frames.forEach((frame) => {
      const inner = frame.querySelector('.parallax-frame__inner');
      if (inner) inner.style.transform = 'none';
    });
    return;
  }

  let rafId = 0;
  const update = () => {
    rafId = 0;
    const vh = window.innerHeight || 900;

    for (const frame of frames) {
      const inner = frame.querySelector('.parallax-frame__inner');
      if (!inner) continue;
      const rect = frame.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) continue;

      const total = vh + rect.height;
      const progress = total > 0 ? Math.min(1, Math.max(0, (vh - rect.top) / total)) : 0.5;
      const maxY = Number.parseFloat(frame.getAttribute('data-parallax-y') || '20');
      const scaleStart = Number.parseFloat(
        frame.getAttribute('data-parallax-scale-start') || '1.12'
      );
      const scaleEnd = Number.parseFloat(
        frame.getAttribute('data-parallax-scale-end') || '1.04'
      );

      const y = -maxY + progress * (maxY * 2);
      const scale = scaleStart + progress * (scaleEnd - scaleStart);
      inner.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    }
  };

  const onScroll = () => {
    if (rafId === 0) rafId = window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

function initCustomCursor(reduced) {
  if (reduced) return;
  const finePointer = window.matchMedia(
    '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
  );
  if (!finePointer.matches) return;

  const root = document.createElement('div');
  root.className = 'custom-cursor';
  root.setAttribute('aria-hidden', 'true');
  root.setAttribute('data-variant', 'default');
  root.innerHTML = `
    <div class="custom-cursor__ring">
      <span class="custom-cursor__label"></span>
    </div>
    <div class="custom-cursor__dot"></div>
  `;
  document.body.appendChild(root);
  document.body.classList.add('has-custom-cursor');

  const ring = root.querySelector('.custom-cursor__ring');
  const labelEl = root.querySelector('.custom-cursor__label');
  const dot = root.querySelector('.custom-cursor__dot');

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let visible = false;
  let pressed = false;
  let variant = 'default';
  let animFrame = 0;

  const getScale = () => {
    if (variant === 'view') return pressed ? 0.9 : 1;
    if (variant === 'interactive') return pressed ? 0.52 : 0.62;
    return pressed ? 0.34 : 0.44;
  };

  const renderFrame = () => {
    ringX += (mouseX - ringX) * 0.2;
    ringY += (mouseY - ringY) * 0.2;

    const scale = getScale();
    ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) scale(${scale})`;
    dot.style.transform = `translate3d(${mouseX.toFixed(2)}px, ${mouseY.toFixed(2)}px, 0)`;

    const settled =
      Math.abs(mouseX - ringX) < 0.15 && Math.abs(mouseY - ringY) < 0.15;
    if (!settled && visible) {
      animFrame = window.requestAnimationFrame(renderFrame);
    } else {
      animFrame = 0;
    }
  };

  const kick = () => {
    if (animFrame === 0) animFrame = window.requestAnimationFrame(renderFrame);
  };

  const setVisible = (next) => {
    visible = next;
    ring.style.opacity = next ? '1' : '0';
    dot.style.opacity = next && variant !== 'view' ? '1' : '0';
  };

  const setVariant = (nextVariant, nextLabel = '') => {
    variant = nextVariant;
    root.setAttribute('data-variant', nextVariant);
    labelEl.textContent = nextLabel;
    dot.style.opacity = visible && nextVariant !== 'view' ? '1' : '0';
    kick();
  };

  const inspectTarget = (target) => {
    if (!(target instanceof HTMLElement)) {
      setVariant('default', '');
      return;
    }

    if (
      target.closest(
        'input[type="text"], input[type="search"], input[type="number"], input[type="date"], textarea'
      )
    ) {
      setVisible(false);
      return;
    }

    // Check explicit editorial view cards BEFORE generic interactive links
    const viewEl = target.closest('[data-cursor="view"]');
    if (viewEl) {
      const label = viewEl.getAttribute('data-cursor-label') || 'VIEW';
      setVariant('view', label);
      return;
    }

    const interactiveEl = target.closest(
      'a, button, select, label[for], [role="tab"], [role="button"]'
    );
    if (interactiveEl) {
      setVariant('interactive', '');
      return;
    }

    setVariant('default', '');
  };

  window.addEventListener(
    'mousemove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
      }
      setVisible(true);
      inspectTarget(e.target);
      kick();
    },
    { passive: true }
  );

  window.addEventListener('mousedown', () => {
    pressed = true;
    kick();
  });

  window.addEventListener('mouseup', () => {
    pressed = false;
    kick();
  });

  document.addEventListener('mouseleave', () => setVisible(false));
  window.addEventListener('blur', () => setVisible(false));
}
