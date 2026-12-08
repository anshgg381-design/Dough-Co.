import { siteConfig, siteImages } from '../data/site-config.js';
import { MENU_ITEMS, PIZZA_ITEMS } from '../data/menu-data.js';
import { CUSTOMER_REVIEWS } from '../data/reviews-data.js';
import { FALLBACK_INSTAGRAM_POSTS } from '../data/instagram-data.js';
import {
  buildWhatsAppGroupUrl,
  buildWhatsAppHalfAndHalfUrl,
  buildWhatsAppReserveUrl,
  generateReservationTimeSlots,
  getKolkataNowParts,
  getLiveOpenStatus,
  GROUP_OCCASIONS,
  validateGroupBookingForm,
  validateReserveForm,
} from '../lib/hours.js';
import {
  escapeHtml,
  formatINR,
  getCategoryHighlights,
  getFeaturedDishesWithImages,
} from '../lib/menu-utils.js';
import { dietaryMarkHtml, iconSvg } from '../lib/icons.js';
import {
  initChrome,
  initParallaxFrames,
  initRevealObserver,
  prefersReducedMotion,
} from '../ui/chrome.js';

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function lerpRange(value, inMin, inMax, outMin, outMax) {
  if (inMax === inMin) return outMax;
  const t = clamp((value - inMin) / (inMax - inMin), 0, 1);
  return outMin + t * (outMax - outMin);
}

/* ==========================================================================
   1. Hero Section — Scroll Reveal, Multi-Plane Medallion Parallax & Live Status
   ========================================================================== */
function initHeroSection() {
  const heroSection = document.getElementById('hero-section');
  const statusDesktop = document.querySelector('[data-testid="live-open-status"]');
  const statusMobile = document.querySelector(
    '[data-testid="live-open-status-mobile"]'
  );

  const syncStatus = () => {
    const label = getLiveOpenStatus(new Date()).label;
    if (statusDesktop) statusDesktop.textContent = label;
    if (statusMobile) statusMobile.textContent = label;
  };
  syncStatus();
  window.setInterval(syncStatus, 60_000);

  if (!heroSection || prefersReducedMotion()) return;

  const rail = document.getElementById('hero-scroll-rail');
  const line2 = document.getElementById('hero-line-2');
  const line3 = document.getElementById('hero-line-3');
  const line4 = document.getElementById('hero-line-4');
  const line5 = document.getElementById('hero-line-5');
  const medallion = document.querySelector('[data-testid="hero-round-parallax"]');
  const orbitalRing = document.getElementById('hero-orbital-outer');
  const innerPhoto = document.getElementById('hero-medallion-photo');

  let rafId = 0;

  const updateHeroMotion = () => {
    rafId = 0;
    const rect = heroSection.getBoundingClientRect();
    const vh = window.innerHeight || 900;

    // scrollYProgress: ['start start', 'end end']
    const stickyTravel = Math.max(1, rect.height - vh);
    const scrollProgress = clamp(-rect.top / stickyTravel, 0, 1);

    // parallaxProgress: ['start start', 'end start']
    const fullTravel = Math.max(1, rect.height);
    const parallaxProgress = clamp(-rect.top / fullTravel, 0, 1);

    if (rail) {
      const scaleY = lerpRange(scrollProgress, 0, 0.9, 0.22, 1);
      rail.style.transform = `scaleY(${scaleY.toFixed(4)})`;
    }

    if (line2) {
      const op = lerpRange(scrollProgress, 0, 0.22, 0.68, 1);
      const x = lerpRange(scrollProgress, 0, 0.22, 6, 0);
      line2.style.opacity = op.toFixed(3);
      line2.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }

    if (line3) {
      const op = lerpRange(scrollProgress, 0.14, 0.4, 0.34, 1);
      const x = lerpRange(scrollProgress, 0.14, 0.42, 12, 0);
      line3.style.opacity = op.toFixed(3);
      line3.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }

    if (line4) {
      const op = lerpRange(scrollProgress, 0.36, 0.64, 0.28, 1);
      const x = lerpRange(scrollProgress, 0.36, 0.66, 14, 0);
      line4.style.opacity = op.toFixed(3);
      line4.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }

    if (line5) {
      const op = lerpRange(scrollProgress, 0.58, 0.86, 0.34, 1);
      const x = lerpRange(scrollProgress, 0.58, 0.88, 14, 0);
      line5.style.opacity = op.toFixed(3);
      line5.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }

    if (medallion) {
      const y = lerpRange(parallaxProgress, 0, 1, 0, -34);
      const scale =
        parallaxProgress <= 0.65
          ? lerpRange(parallaxProgress, 0, 0.65, 1, 1.04)
          : lerpRange(parallaxProgress, 0.65, 1, 1.04, 1.01);
      const rot = lerpRange(parallaxProgress, 0, 1, 0, 2);
      medallion.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
    }

    if (innerPhoto) {
      const py = lerpRange(parallaxProgress, 0, 1, 0, 20);
      const pscale = lerpRange(parallaxProgress, 0, 1, 1, 1.1);
      innerPhoto.style.transform = `translate3d(0, ${py.toFixed(2)}px, 0) scale(${pscale.toFixed(4)})`;
    }

    if (orbitalRing) {
      const orot = lerpRange(parallaxProgress, 0, 1, 0, 56);
      const oscale = lerpRange(parallaxProgress, 0, 1, 1, 1.04);
      orbitalRing.style.transform = `rotate(${orot.toFixed(2)}deg) scale(${oscale.toFixed(4)})`;
    }
  };

  const onScroll = () => {
    if (rafId === 0) rafId = window.requestAnimationFrame(updateHeroMotion);
  };

  updateHeroMotion();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

/* ==========================================================================
   2. Menu Preview 50/50 Editorial Split Grid
   ========================================================================== */
function renderMenuPreview() {
  const container = document.getElementById('menu-split-frame');
  if (!container) return;

  const counts = {
    pizzas: MENU_ITEMS.filter((i) => i.category === 'pizzas').length,
    pastas: MENU_ITEMS.filter((i) => i.category === 'pastas').length,
    tacos: MENU_ITEMS.filter((i) => i.category === 'tacos').length,
    drinks: MENU_ITEMS.filter((i) => i.category === 'drinks').length,
  };

  const rows = [
    {
      indexLabel: '01',
      category: 'pizzas',
      script: 'Wood-fired',
      title: 'PIZZA',
      countLabel: `${counts.pizzas} dishes on the menu`,
      summary:
        'From Queen Margherita and Burrata Margherita to Chipotle Paneer and Chicken Pepperoni, baked fresh to order.',
      ctaLabel: 'See pizza',
      image: siteImages.heroPizza,
      imageAlt: 'Napoli pizza from Dough & Co.',
      imgClass: '',
      photoOnRight: false,
      parallaxY: 24,
    },
    {
      indexLabel: '02',
      category: 'pastas',
      script: 'Freshly sauced',
      title: 'PASTA',
      countLabel: `${counts.pastas} pasta & large plates`,
      summary:
        'Truffle Wild Mushroom Spaghetti, Penne Alfredo, Chicken Bolognese, Spinach Ricotta Ravioli and Classic Lasagne.',
      ctaLabel: 'See pasta',
      image: siteImages.truffleMushroomSpaghetti,
      imageAlt: 'Truffle Wild Mushroom Spaghetti Pasta from Dough & Co.',
      imgClass: '',
      photoOnRight: true,
      parallaxY: 20,
    },
    {
      indexLabel: '03',
      category: 'tacos',
      script: 'Bold Mexican',
      title: 'TACOS',
      countLabel: `${counts.tacos} Mexican dishes`,
      summary:
        'Tacos, quesadillas, burritos and fajita plates served across our vegetarian and non-vegetarian kitchen sections.',
      ctaLabel: 'See tacos',
      image: siteImages.tableSetting,
      imageAlt: 'Table setting with chilli oil at Dough & Co.',
      imgClass: '',
      photoOnRight: false,
      parallaxY: 24,
    },
    {
      indexLabel: '04',
      category: 'drinks',
      script: 'From the bar',
      title: 'COFFEE & DRINKS',
      countLabel: `${counts.drinks} coffees and drinks`,
      summary:
        'Espresso classics, iced coffees, matcha, cold brews, shakes and house refreshers poured all day from our coffee bar.',
      ctaLabel: 'See coffee & drinks',
      image: siteImages.interiorBar,
      imageAlt: 'Espresso machine and coffee bar counter at Dough & Co.',
      imgClass: 'menu-split-photo__bar-pos',
      photoOnRight: true,
      parallaxY: 20,
    },
  ];

  container.innerHTML = rows
    .map((row) => {
      const highlights = getCategoryHighlights(MENU_ITEMS, row.category, 3);
      const ledgerHtml = highlights
        .map(
          (dish) => `
          <li class="menu-split-ledger__item">
            <span class="menu-split-ledger__name">${escapeHtml(dish.name)}</span>
            <span class="menu-split-ledger__price tabular-nums">${formatINR(dish.price)}</span>
          </li>`
        )
        .join('');

      return `
        <div
          data-testid="menu-split-${row.category}"
          class="menu-split-row ${row.photoOnRight ? 'menu-split-row--right' : 'menu-split-row--left'}"
        >
          <a
            href="menu.html?category=${row.category}"
            aria-label="Explore ${escapeHtml(row.title)} menu"
            data-cursor="view"
            data-cursor-label="EXPLORE"
            class="menu-split-photo"
          >
            <div class="hover-scale-frame">
              <div
                class="parallax-frame"
                data-parallax-y="${row.parallaxY}"
                data-parallax-scale-start="1.13"
                data-parallax-scale-end="1.04"
              >
                <div class="parallax-frame__inner">
                  <img
                    src="${row.image}"
                    alt="${escapeHtml(row.imageAlt)}"
                    loading="eager"
                    decoding="async"
                    referrerpolicy="no-referrer"
                    class="${row.imgClass}"
                  />
                </div>
              </div>
            </div>
          </a>

          <div class="menu-split-copy">
            <p class="menu-split-kicker tabular-nums">
              <span>${row.indexLabel}</span>
              <span aria-hidden="true" class="menu-split-kicker__dot">·</span>
              <span>${escapeHtml(row.countLabel)}</span>
            </p>

            <div class="script-heading script-heading--center reveal-on-scroll">
              <span aria-hidden="true" class="script-heading__script">${escapeHtml(row.script)}</span>
              <div class="script-heading__title-wrap">
                <h2 class="script-heading__title">${escapeHtml(row.title)}</h2>
              </div>
            </div>

            <div class="menu-split-rule">
              <div aria-hidden="true" class="arch-rule reveal-rule"></div>
            </div>

            <div class="menu-split-body reveal-on-scroll" data-reveal-delay="80">
              <p class="menu-split-summary">${escapeHtml(row.summary)}</p>

              <ul aria-label="Popular ${escapeHtml(row.title.toLowerCase())} items" class="menu-split-ledger">
                ${ledgerHtml}
              </ul>

              <div class="menu-split-cta">
                <a href="menu.html?category=${row.category}" class="ticket-btn ticket-btn--ink">
                  <span aria-hidden="true" class="ticket-btn__wipe"></span>
                  <span class="ticket-btn__inner">
                    <span>${escapeHtml(row.ctaLabel)}</span>
                    ${iconSvg('arrow-right', 'icon ticket-btn__arrow-right')}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

/* ==========================================================================
   3. Featured Dishes 3x2 Architectural Grid
   ========================================================================== */
function renderFeaturedDishes() {
  const grid = document.querySelector('[data-testid="featured-dishes-grid"]');
  if (!grid) return;

  const dishes = getFeaturedDishesWithImages(MENU_ITEMS);
  grid.innerHTML = dishes
    .map(
      (dish, idx) => `
      <li
        data-testid="featured-dish-item"
        class="featured-card reveal-on-scroll"
        data-reveal-delay="${(idx % 3) * 80}"
      >
        <a
          href="menu.html?category=${dish.category}"
          data-cursor="view"
          data-cursor-label="MENU"
          class="featured-card__link"
        >
          <div class="featured-card__media">
            <div class="hover-scale-frame">
              <img
                src="${dish.image}"
                alt="${escapeHtml(dish.name)}"
                loading="eager"
                decoding="async"
                referrerpolicy="no-referrer"
              />
            </div>
          </div>

          <div class="featured-card__body">
            <div>
              <p class="featured-card__subcat">${escapeHtml(dish.subCategory)}</p>
              <div class="featured-card__head">
                <div class="featured-card__title-wrap">
                  ${dietaryMarkHtml(dish.dietary)}
                  <h3 class="featured-card__title">${escapeHtml(dish.name)}</h3>
                </div>
                <span class="featured-card__price tabular-nums">${formatINR(dish.price)}</span>
              </div>
              ${
                dish.description
                  ? `<p class="featured-card__desc">${escapeHtml(dish.description)}</p>`
                  : ''
              }
            </div>

            <div class="featured-card__footer">
              <span>See in ${escapeHtml(dish.categoryLabel)}</span>
              ${iconSvg('arrow-right', 'icon-sm')}
            </div>
          </div>
        </a>
        <span aria-hidden="true" class="card-gold-accent"></span>
      </li>
    `
    )
    .join('');
}

/* ==========================================================================
   4. Half & Half Interactive 2-Half Pizza Builder
   ========================================================================== */
function initHalfAndHalfBuilder() {
  const leftSelect = document.getElementById('half-left-select');
  const rightSelect = document.getElementById('half-right-select');
  if (!leftSelect || !rightSelect) return;

  const leftTag = document.getElementById('half-left-diet');
  const rightTag = document.getElementById('half-right-diet');
  const leftDetails = document.getElementById('half-left-details');
  const rightDetails = document.getElementById('half-right-details');
  const summaryEl = document.querySelector('[data-testid="half-and-half-summary"]');
  const whatsappLink = document.querySelector(
    '[data-testid="half-and-half-whatsapp"]'
  );
  const swapBtn = document.getElementById('half-swap-btn');
  const shuffleBtn = document.querySelector('[data-testid="half-and-half-shuffle"]');

  const optionsHtml = PIZZA_ITEMS.map(
    (pizza) =>
      `<option value="${escapeHtml(pizza.id)}">${escapeHtml(pizza.name)} (${
        pizza.dietary === 'veg' ? 'Veg' : 'Non-Veg'
      }) — ${formatINR(pizza.price)}</option>`
  ).join('');

  leftSelect.innerHTML = optionsHtml;
  rightSelect.innerHTML = optionsHtml;

  let leftId =
    PIZZA_ITEMS.find((p) => p.id === 'burrata-margherita-pizza')?.id ??
    PIZZA_ITEMS[0].id;
  let rightId =
    PIZZA_ITEMS.find((p) => p.id === 'chipotle-paneer-pizza')?.id ??
    PIZZA_ITEMS[1]?.id ??
    PIZZA_ITEMS[0].id;

  const renderDietTag = (el, type) => {
    if (!el) return;
    const isVeg = type === 'veg';
    el.className = `half-diet-tag ${isVeg ? '' : 'half-diet-tag--nonveg'}`;
    el.innerHTML = `
      <span aria-hidden="true" class="half-diet-tag__box">
        <span class="half-diet-tag__dot"></span>
      </span>
      <span>${isVeg ? 'Veg' : 'Non-Veg'}</span>
    `;
  };

  const renderDetails = (el, pizza) => {
    if (!el) return;
    el.innerHTML = `
      <div class="half-details">
        <div class="half-details__top">
          <h3 class="half-details__title">${escapeHtml(pizza.name)}</h3>
          <span class="half-details__price tabular-nums">${formatINR(pizza.price)} whole</span>
        </div>
        <p class="half-details__desc">${escapeHtml(pizza.description)}</p>
      </div>
    `;
  };

  const sync = () => {
    const leftPizza =
      PIZZA_ITEMS.find((p) => p.id === leftId) ?? PIZZA_ITEMS[0];
    const rightPizza =
      PIZZA_ITEMS.find((p) => p.id === rightId) ??
      PIZZA_ITEMS[1] ??
      PIZZA_ITEMS[0];

    leftSelect.value = leftPizza.id;
    rightSelect.value = rightPizza.id;

    renderDietTag(leftTag, leftPizza.dietary);
    renderDietTag(rightTag, rightPizza.dietary);
    renderDetails(leftDetails, leftPizza);
    renderDetails(rightDetails, rightPizza);

    if (summaryEl) {
      summaryEl.innerHTML = `${escapeHtml(leftPizza.name)} <span class="half-summary__plus">+</span> ${escapeHtml(rightPizza.name)}`;
    }

    if (whatsappLink) {
      whatsappLink.setAttribute(
        'href',
        buildWhatsAppHalfAndHalfUrl(leftPizza.name, rightPizza.name)
      );
    }
  };

  leftSelect.addEventListener('change', (e) => {
    leftId = e.target.value;
    sync();
  });

  rightSelect.addEventListener('change', (e) => {
    rightId = e.target.value;
    sync();
  });

  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      const prev = leftId;
      leftId = rightId;
      rightId = prev;
      sync();
    });
  }

  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      if (PIZZA_ITEMS.length < 2) return;
      const nextLeftIdx =
        (PIZZA_ITEMS.findIndex((p) => p.id === leftId) + 3) % PIZZA_ITEMS.length;
      let nextRightIdx =
        (PIZZA_ITEMS.findIndex((p) => p.id === rightId) + 7) % PIZZA_ITEMS.length;
      if (nextRightIdx === nextLeftIdx) {
        nextRightIdx = (nextRightIdx + 1) % PIZZA_ITEMS.length;
      }
      leftId = PIZZA_ITEMS[nextLeftIdx].id;
      rightId = PIZZA_ITEMS[nextRightIdx].id;
      sync();
    });
  }

  sync();
}

/* ==========================================================================
   5. Customer Reviews 2x2 Google Review Grid
   ========================================================================== */
function renderCustomerReviews() {
  const grid = document.querySelector('[data-testid="customer-reviews-grid"]');
  if (!grid) return;

  grid.innerHTML = CUSTOMER_REVIEWS.map((review, idx) => {
    const photo = siteImages[review.photoKey];
    const stars = Array.from({ length: review.rating })
      .map(() => iconSvg('star', ''))
      .join('');

    return `
      <article
        data-testid="customer-review-card"
        class="review-card reveal-on-scroll"
        data-reveal-delay="${(idx % 2) * 100}"
      >
        <div class="review-card__media">
          <div class="hover-scale-frame">
            <div
              class="parallax-frame"
              data-parallax-y="16"
              data-parallax-scale-start="1.10"
              data-parallax-scale-end="1.03"
            >
              <div class="parallax-frame__inner">
                <img
                  src="${photo}"
                  alt="${escapeHtml(review.photoAlt)}"
                  loading="eager"
                  decoding="async"
                  referrerpolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="review-card__body">
          <div>
            <div class="review-card__meta-top">
              <div
                role="img"
                aria-label="${review.rating} out of 5 stars on Google"
                class="review-stars"
              >
                ${stars}
              </div>
              <span class="review-source">${escapeHtml(review.source)} Review</span>
            </div>

            <blockquote class="review-quote">
              &ldquo;${escapeHtml(review.quote)}&rdquo;
            </blockquote>
          </div>

          <footer class="review-footer">
            <div>
              <p class="review-author">${escapeHtml(review.author)}</p>
              <p class="review-context">${escapeHtml(review.visitContext)}</p>
            </div>
            <p class="review-ordered">${escapeHtml(review.ordered)}</p>
          </footer>
        </div>

        <span aria-hidden="true" class="card-gold-accent"></span>
      </article>
    `;
  }).join('');
}

/* ==========================================================================
   6. Instagram Feed 6-Cell Grid + Optional Live API Upgrade
   ========================================================================== */
function initInstagramFeed() {
  const grid = document.querySelector('[data-testid="instagram-feed-grid"]');
  const statusEl = document.getElementById('instagram-feed-source');
  if (!grid) return;

  const renderPosts = (posts) => {
    grid.innerHTML = posts
      .slice(0, 6)
      .map(
        (post, idx) => `
        <a
          href="${escapeHtml(post.permalink)}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View Instagram post: ${escapeHtml(post.caption.slice(0, 80))}..."
          data-testid="instagram-post-card"
          data-cursor="view"
          data-cursor-label="INSTAGRAM"
          class="instagram-card reveal-on-scroll"
          data-reveal-delay="${idx * 55}"
        >
          <div class="instagram-card__photo">
            <img
              src="${escapeHtml(post.mediaUrl)}"
              alt="${escapeHtml(post.caption || 'Dough & Co. Instagram photo')}"
              loading="eager"
              decoding="async"
              referrerpolicy="no-referrer"
            />
          </div>

          <div aria-hidden="true" class="instagram-card__overlay">
            <div class="instagram-card__overlay-top">
              ${iconSvg('instagram', 'icon')}
              <span class="instagram-card__date">${escapeHtml(post.shortDate)}</span>
            </div>

            <p class="instagram-card__caption">${escapeHtml(post.caption)}</p>

            <div class="instagram-card__overlay-bottom">
              <span>${escapeHtml(post.location || 'Model Town')}</span>
              ${iconSvg('arrow-up-right', 'icon-xs')}
            </div>
          </div>
        </a>
      `
      )
      .join('');
    initRevealObserver();
  };

  renderPosts(FALLBACK_INSTAGRAM_POSTS);

  // Attempt live upgrade when served via local Node server with INSTAGRAM_ACCESS_TOKEN
  fetch('/api/instagram')
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && Array.isArray(data.posts) && data.posts.length > 0) {
        renderPosts(data.posts);
        if (statusEl && data.source === 'live') {
          statusEl.textContent = 'Live Instagram Feed';
        }
      }
    })
    .catch(() => {
      // Static hosting without API route keeps fallback posts silently
    });
}

/* ==========================================================================
   7. Reserve a Table & Group/Party Interactive Form
   ========================================================================== */
function initReserveSection() {
  const form = document.getElementById('reserve-form');
  if (!form) return;

  const initialDate = getKolkataNowParts(new Date()).dateStr;

  const scriptEl = document.getElementById('reserve-script');
  const titleEl = document.getElementById('reserve-heading');
  const leadEl = document.getElementById('reserve-lead');
  const tabTable = document.querySelector('[data-testid="booking-mode-table"]');
  const tabGroup = document.querySelector('[data-testid="booking-mode-group"]');

  const occasionWrap = document.getElementById('reserve-occasion-wrap');
  const occasionChips = document.getElementById('reserve-occasion-chips');
  const notesWrap = document.getElementById('reserve-notes-wrap');
  const nameLabel = document.getElementById('reserve-name-label');
  const nameInput = document.getElementById('reserve-name');
  const guestsLabel = document.getElementById('reserve-guests-label');
  const guestPresetsWrap = document.getElementById('reserve-guest-presets');
  const guestsInput = document.getElementById('reserve-guests');
  const dateInput = document.getElementById('reserve-date');
  const timeSelect = document.getElementById('reserve-time');
  const notesInput = document.getElementById('reserve-notes');
  const submitLabel = document.getElementById('reserve-submit-label');

  const errorEls = {
    name: document.getElementById('reserve-error-name'),
    guests: document.getElementById('reserve-error-guests'),
    date: document.getElementById('reserve-error-date'),
    time: document.getElementById('reserve-error-time'),
  };

  const readyBox = document.querySelector('[data-testid="whatsapp-reserve-ready"]');
  const readySummary = document.getElementById('reserve-ready-summary');
  const readyLink = document.getElementById('reserve-ready-link');

  let mode = 'table';
  let occasion = 'Birthday';
  let selectedTime = '';

  const hideReady = () => {
    if (readyBox) readyBox.classList.add('hidden');
  };

  const clearErrors = () => {
    Object.entries(errorEls).forEach(([key, el]) => {
      if (el) {
        el.textContent = '';
        el.classList.add('hidden');
      }
      const input = form.querySelector(`[name="${key}"]`);
      if (input) input.setAttribute('aria-invalid', 'false');
    });
  };

  const showErrors = (errors) => {
    clearErrors();
    Object.entries(errors).forEach(([key, msg]) => {
      const el = errorEls[key];
      if (el && msg) {
        el.textContent = msg;
        el.classList.remove('hidden');
      }
      const input = form.querySelector(`[name="${key}"]`);
      if (input) input.setAttribute('aria-invalid', 'true');
    });
  };

  const renderOccasionChips = () => {
    if (!occasionChips) return;
    occasionChips.innerHTML = GROUP_OCCASIONS.map(
      (item) => `
      <button
        type="button"
        class="occasion-chip"
        aria-pressed="${occasion === item ? 'true' : 'false'}"
        data-occasion="${escapeHtml(item)}"
      >${escapeHtml(item)}</button>
    `
    ).join('');

    occasionChips.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        occasion = btn.getAttribute('data-occasion') || 'Birthday';
        hideReady();
        renderOccasionChips();
      });
    });
  };

  const renderGuestPresets = () => {
    if (!guestPresetsWrap || !guestsInput) return;
    const presets = mode === 'group' ? ['8', '12', '20', '30'] : ['2', '4', '6', '8'];
    guestPresetsWrap.innerHTML = presets
      .map(
        (preset) => `
        <button
          type="button"
          class="guest-preset-btn tabular-nums ${guestsInput.value === preset ? 'is-active' : ''}"
          data-preset="${preset}"
        >${preset}</button>
      `
      )
      .join('');

    guestPresetsWrap.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        guestsInput.value = btn.getAttribute('data-preset') || '2';
        hideReady();
        renderGuestPresets();
      });
    });
  };

  const populateTimeSlots = (dateStr) => {
    if (!timeSelect) return;
    const slots = generateReservationTimeSlots(dateStr);
    timeSelect.innerHTML = slots
      .map((slot) => `<option value="${escapeHtml(slot)}">${escapeHtml(slot)}</option>`)
      .join('');

    if (selectedTime && slots.includes(selectedTime)) {
      timeSelect.value = selectedTime;
    } else if (selectedTime && slots.length > 0) {
      selectedTime = slots[slots.length - 1];
      timeSelect.value = selectedTime;
    } else {
      const preferred = slots.find((s) => s === '7:30 PM') ?? slots[0] ?? '';
      timeSelect.value = preferred;
    }
  };

  const syncModeUI = () => {
    const isGroup = mode === 'group';
    if (tabTable) tabTable.setAttribute('aria-selected', isGroup ? 'false' : 'true');
    if (tabGroup) tabGroup.setAttribute('aria-selected', isGroup ? 'true' : 'false');
    if (scriptEl) {
      scriptEl.textContent = isGroup ? 'Celebrate together' : 'Book your table';
    }
    if (titleEl) {
      titleEl.textContent = isGroup ? 'GROUP & PARTY' : 'RESERVE A TABLE';
    }
    if (leadEl) {
      leadEl.textContent = isGroup
        ? 'Planning a birthday table, family dinner or friends reunion in Model Town? Send your headcount and menu notes directly on WhatsApp.'
        : 'Send your request directly on WhatsApp, or call us to reserve a table at our Model Town dining room.';
    }
    if (occasionWrap) occasionWrap.classList.toggle('hidden', !isGroup);
    if (notesWrap) notesWrap.classList.toggle('hidden', !isGroup);
    if (nameLabel) nameLabel.textContent = isGroup ? 'Host Name' : 'Name';
    if (nameInput) {
      nameInput.placeholder = isGroup ? 'Organizer name' : 'Your name';
    }
    if (guestsLabel) {
      guestsLabel.textContent = isGroup ? 'Party Size (6–60)' : 'Guests';
    }
    if (guestsInput) {
      guestsInput.min = isGroup ? '6' : '1';
      guestsInput.max = isGroup ? '60' : '30';
    }
    if (submitLabel) {
      submitLabel.textContent = isGroup
        ? 'Send party inquiry on WhatsApp'
        : 'Reserve on WhatsApp';
    }
    renderGuestPresets();
  };

  const switchMode = (nextMode) => {
    mode = nextMode;
    clearErrors();
    hideReady();
    if (guestsInput) {
      const current = Number.parseInt(guestsInput.value, 10);
      if (nextMode === 'group') {
        if (!Number.isFinite(current) || current < 6) guestsInput.value = '12';
      } else {
        if (!Number.isFinite(current) || current > 30) {
          guestsInput.value = '4';
        } else if (current === 12) {
          guestsInput.value = '2';
        }
      }
    }
    syncModeUI();
  };

  if (tabTable) tabTable.addEventListener('click', () => switchMode('table'));
  if (tabGroup) tabGroup.addEventListener('click', () => switchMode('group'));

  if (dateInput) {
    dateInput.min = initialDate;
    dateInput.value = initialDate;
    populateTimeSlots(initialDate);
    dateInput.addEventListener('change', (e) => {
      hideReady();
      populateTimeSlots(e.target.value);
    });
  }

  if (timeSelect) {
    timeSelect.addEventListener('change', (e) => {
      selectedTime = e.target.value;
      hideReady();
    });
  }

  if (nameInput) nameInput.addEventListener('input', hideReady);
  if (notesInput) notesInput.addEventListener('input', hideReady);
  if (guestsInput) {
    guestsInput.addEventListener('input', () => {
      hideReady();
      renderGuestPresets();
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = {
      name: nameInput ? nameInput.value : '',
      date: dateInput ? dateInput.value : '',
      time: timeSelect ? timeSelect.value : '',
      guests: guestsInput ? guestsInput.value : '',
    };

    if (mode === 'table') {
      const errors = validateReserveForm(values);
      if (Object.keys(errors).length > 0) {
        showErrors(errors);
        hideReady();
        return;
      }
      clearErrors();
      const url = buildWhatsAppReserveUrl(values);
      if (readySummary) {
        readySummary.textContent = `Table for ${values.guests} on ${values.date} at ${values.time} under ${values.name.trim()}.`;
      }
      if (readyLink) readyLink.setAttribute('href', url);
      if (readyBox) readyBox.classList.remove('hidden');
      return;
    }

    const groupValues = {
      ...values,
      occasion,
      notes: notesInput ? notesInput.value : '',
    };
    const errors = validateGroupBookingForm(groupValues);
    if (Object.keys(errors).length > 0) {
      showErrors(errors);
      hideReady();
      return;
    }
    clearErrors();
    const url = buildWhatsAppGroupUrl(groupValues);
    if (readySummary) {
      readySummary.textContent = `${occasion} inquiry for ${values.guests} guests on ${values.date} at ${values.time} hosted by ${values.name.trim()}.`;
    }
    if (readyLink) readyLink.setAttribute('href', url);
    if (readyBox) readyBox.classList.remove('hidden');
  });

  renderOccasionChips();
  syncModeUI();
}

/* ==========================================================================
   8. Visit Section — Live Hours Highlight, Copy Address & Map / Fallback
   ========================================================================== */
function initVisitSection() {
  const statusEl = document.getElementById('visit-hours-status');
  const weekdayRow = document.querySelector('[data-testid="hours-row-weekday"]');
  const weekendRow = document.querySelector('[data-testid="hours-row-weekend"]');
  const weekdayToday = document.getElementById('hours-today-weekday');
  const weekendToday = document.getElementById('hours-today-weekend');

  const syncHours = () => {
    const status = getLiveOpenStatus(new Date());
    if (statusEl) statusEl.textContent = status.label;
    if (weekdayRow) {
      weekdayRow.setAttribute(
        'data-today',
        status.todayGroup === 'weekday' ? 'true' : 'false'
      );
    }
    if (weekendRow) {
      weekendRow.setAttribute(
        'data-today',
        status.todayGroup === 'weekend' ? 'true' : 'false'
      );
    }
    if (weekdayToday) {
      weekdayToday.classList.toggle('hidden', status.todayGroup !== 'weekday');
    }
    if (weekendToday) {
      weekendToday.classList.toggle('hidden', status.todayGroup !== 'weekend');
    }
  };
  syncHours();
  window.setInterval(syncHours, 60_000);

  // Copy Address Button
  const copyBtn = document.querySelector('[data-testid="copy-address-button"]');
  const copyAnnounce = document.getElementById('copy-address-announce');
  let copyTimer = 0;

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(siteConfig.address.full);
        copyBtn.innerHTML = `${iconSvg('check', 'icon-sm copy-address-btn__check')}<span>Address copied</span>`;
        if (copyAnnounce) {
          copyAnnounce.textContent = 'Dough & Co. address copied to clipboard.';
        }
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.innerHTML = `${iconSvg('copy', 'icon-sm')}<span>Copy address</span>`;
          if (copyAnnounce) copyAnnounce.textContent = '';
        }, 2200);
      } catch {
        // Clipboard unavailable in restricted context
      }
    });
  }

  initVisitMap();
}

function renderStaticMapFallback(container, message = '') {
  container.innerHTML = `
    <div data-testid="visit-map-fallback" class="visit-map-fallback">
      <div class="visit-map-fallback__top">
        ${iconSvg('map-pin', 'icon-md visit-map-fallback__pin')}
        <div>
          <p class="visit-map-fallback__eyebrow">Model Town, Panipat</p>
          <p class="visit-map-fallback__name">${escapeHtml(siteConfig.name)}</p>
          <p class="visit-map-fallback__addr">${escapeHtml(siteConfig.address.full)}</p>
          ${message ? `<p class="visit-map-fallback__note">${escapeHtml(message)}</p>` : ''}
        </div>
      </div>

      <div class="visit-map-fallback__bottom">
        <span class="visit-map-fallback__landmark">
          Landmark: Next to IDFC Bank, near Ram Lal Chowk
        </span>
        <a
          href="${siteConfig.links.maps}"
          target="_blank"
          rel="noopener noreferrer"
          class="visit-map-fallback__cta"
        >
          <span>Open in Google Maps</span>
          ${iconSvg('arrow-up-right', 'icon')}
        </a>
      </div>
    </div>
  `;
}

function loadGoogleMapsScript(apiKey) {
  return new Promise((resolve, reject) => {
    if (window.google?.maps?.importLibrary) {
      resolve();
      return;
    }
    const existing = document.getElementById('google-maps-js-sdk');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Maps load error')), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.id = 'google-maps-js-sdk';
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=weekly&language=en&region=IN&loading=async`;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Maps load error'));
    document.head.appendChild(script);
  });
}

async function initVisitMap() {
  const container = document.getElementById('visit-map-container');
  if (!container) return;

  try {
    const res = await fetch('/api/location', { cache: 'no-store' });
    if (!res.ok) {
      renderStaticMapFallback(container);
      return;
    }
    const payload = await res.json();
    if (payload.quotaExceeded) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }

    const apiKey = payload.mapsApiKey || '';
    if (!apiKey) {
      renderStaticMapFallback(container);
      return;
    }

    await loadGoogleMapsScript(apiKey);
    const { Map, InfoWindow } = await window.google.maps.importLibrary('maps');
    const { AdvancedMarkerElement, PinElement } =
      await window.google.maps.importLibrary('marker');

    let place = payload.place;
    if (!place) {
      const { Place } = await window.google.maps.importLibrary('places');
      const result = await Place.searchByText({
        textQuery: `${siteConfig.name} ${siteConfig.address.full}`,
        fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
        maxResultCount: 1,
        region: 'IN',
      });
      const first = result.places?.[0];
      if (first?.location) {
        place = {
          displayName: first.displayName ?? siteConfig.name,
          formattedAddress: first.formattedAddress ?? siteConfig.address.full,
          lat: first.location.lat(),
          lng: first.location.lng(),
          googleMapsUri: first.googleMapsURI ?? siteConfig.links.maps,
        };
      }
    }

    if (!place) {
      renderStaticMapFallback(container);
      return;
    }

    container.innerHTML =
      '<div data-testid="visit-google-map" style="width:100%;height:100%;"></div>';
    const mapCanvas = container.firstElementChild;
    const position = { lat: place.lat, lng: place.lng };

    const map = new Map(mapCanvas, {
      mapId: 'DEMO_MAP_ID',
      zoom: 16,
      center: position,
      gestureHandling: 'cooperative',
      streetViewControl: false,
      mapTypeControl: false,
      fullscreenControl: true,
    });

    const pin = new PinElement({
      background: '#0B0A09',
      borderColor: '#0B0A09',
      glyphColor: '#F5C300',
      scale: 1.18,
    });

    const marker = new AdvancedMarkerElement({
      map,
      position,
      title: place.displayName,
      content: pin.element,
    });

    const infoWindow = new InfoWindow({
      maxWidth: 270,
      content: `
        <div style="padding:4px;color:#0B0A09;font-family:'DM Sans',sans-serif;">
          <p style="margin:0;font-family:'Antonio',sans-serif;font-size:17px;font-weight:700;text-transform:uppercase;">${escapeHtml(place.displayName)}</p>
          <p style="margin:4px 0 0;font-size:12px;line-height:1.35;color:#46423D;">${escapeHtml(place.formattedAddress)}</p>
          <a href="${escapeHtml(place.googleMapsUri)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:4px;margin-top:8px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#8C6200;text-decoration:underline;text-underline-offset:4px;">Get directions ↗</a>
        </div>
      `,
    });

    infoWindow.open({ map, anchor: marker });
    marker.addListener('click', () => infoWindow.open({ map, anchor: marker }));
  } catch {
    renderStaticMapFallback(container);
  }
}

/* ==========================================================================
   Bootstrap Homepage
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  renderMenuPreview();
  renderFeaturedDishes();
  initHalfAndHalfBuilder();
  renderCustomerReviews();
  initInstagramFeed();
  initReserveSection();
  initVisitSection();
  initHeroSection();

  initChrome({ page: 'home', solidHeader: false });
  initRevealObserver();
  initParallaxFrames();
});
