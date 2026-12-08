import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menu-data.js';
import {
  escapeHtml,
  filterMenuItems,
  formatINR,
  getCategoryCounts,
  groupMenuBySubCategory,
  parseMenuCategoryParam,
} from '../lib/menu-utils.js';
import { dietaryMarkHtml } from '../lib/icons.js';
import { initChrome, prefersReducedMotion } from '../ui/chrome.js';

const DIETARY_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg' },
  { id: 'non-veg', label: 'Non-veg' },
];

function toSubCategoryAnchor(label) {
  return `menu-group-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

function initMenuPage() {
  const section = document.getElementById('menu');
  if (!section) return;

  const tabsContainer = document.getElementById('menu-tabs');
  const dietContainer = document.getElementById('diet-toggle-group');
  const searchInput = document.getElementById('menu-search-input');
  const searchClear = document.getElementById('menu-search-clear');
  const jumpBar = document.getElementById('menu-jump-bar');
  const listContainer = document.getElementById('menu-list-root');
  const countEl = document.querySelector('[data-testid="menu-item-count"]');
  const printSummaryEl = document.getElementById('print-masthead-summary');

  const togglePrintBtn = document.querySelector(
    '[data-testid="toggle-print-preview"]'
  );
  const exitPrintBtn = document.querySelector(
    '[data-testid="exit-print-preview"]'
  );
  const printButtons = Array.from(
    document.querySelectorAll('[data-action="print-menu"]')
  );
  const backToTopBtn = document.getElementById('menu-back-to-top');

  const categoryCounts = getCategoryCounts(MENU_ITEMS);
  const urlParams = new URLSearchParams(window.location.search);

  let activeCategory = parseMenuCategoryParam(urlParams.get('category'));
  let dietary = 'all';
  let query = '';
  let printPreview = false;

  const syncUrlCategory = (category) => {
    try {
      const nextUrl =
        category === 'all'
          ? window.location.pathname
          : `${window.location.pathname}?category=${encodeURIComponent(category)}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore if running from restricted file:// origin
    }
  };

  const renderTabs = () => {
    if (!tabsContainer) return;
    tabsContainer.innerHTML = MENU_CATEGORIES.map((category) => {
      const isActive = activeCategory === category.id;
      const count = categoryCounts[category.id];
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive ? 'true' : 'false'}"
          data-category="${category.id}"
          class="menu-tab"
        >
          <span>${escapeHtml(category.label)}</span>
          <span class="menu-tab__count tabular-nums">${count}</span>
        </button>
      `;
    }).join('');

    tabsContainer.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-category') || 'all';
        syncUrlCategory(activeCategory);
        renderAll();
      });
    });
  };

  const renderDietaryToggle = () => {
    if (!dietContainer) return;
    dietContainer.innerHTML = DIETARY_OPTIONS.map(
      (opt) => `
      <button
        type="button"
        aria-pressed="${dietary === opt.id ? 'true' : 'false'}"
        data-diet="${opt.id}"
        class="diet-toggle-btn"
      >${escapeHtml(opt.label)}</button>
    `
    ).join('');

    dietContainer.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        dietary = btn.getAttribute('data-diet') || 'all';
        renderAll();
      });
    });
  };

  const renderAll = () => {
    renderTabs();
    renderDietaryToggle();

    const filtered = filterMenuItems(MENU_ITEMS, {
      category: activeCategory,
      dietary,
      query,
    });
    const grouped = groupMenuBySubCategory(filtered);
    const activeLabel =
      MENU_CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'All';

    if (countEl) {
      countEl.textContent = `${filtered.length} of ${MENU_ITEMS.length} items`;
    }

    if (printSummaryEl) {
      printSummaryEl.textContent = `${activeLabel} · ${filtered.length} items (INR)`;
    }

    if (searchClear) {
      searchClear.classList.toggle('hidden', query.length === 0);
    }

    if (jumpBar) {
      if (grouped.length > 2) {
        jumpBar.classList.remove('hidden');
        jumpBar.innerHTML = `
          <span class="menu-jump-bar__label">Jump to:</span>
          ${grouped
            .map(
              (group) =>
                `<a href="#${toSubCategoryAnchor(group.subCategory)}" class="menu-jump-bar__link">${escapeHtml(group.subCategory)}</a>`
            )
            .join('')}
        `;
      } else {
        jumpBar.classList.add('hidden');
        jumpBar.innerHTML = '';
      }
    }

    if (!listContainer) return;

    if (grouped.length === 0) {
      listContainer.innerHTML = `
        <div class="menu-empty">
          <p class="menu-empty__title">No dishes match that search.</p>
          <button type="button" id="menu-reset-filters" class="menu-empty__reset">
            Reset filters
          </button>
        </div>
      `;
      const resetBtn = document.getElementById('menu-reset-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          activeCategory = 'all';
          dietary = 'all';
          query = '';
          if (searchInput) searchInput.value = '';
          syncUrlCategory('all');
          renderAll();
        });
      }
      return;
    }

    listContainer.innerHTML = `
      <div class="menu-groups">
        ${grouped
          .map(
            (group) => `
          <div id="${toSubCategoryAnchor(group.subCategory)}" class="menu-group">
            <div class="menu-group__head">
              <h3 class="menu-group__title">${escapeHtml(group.subCategory)}</h3>
              <span class="menu-group__count tabular-nums">${group.items.length}</span>
            </div>

            <ul class="menu-items-grid">
              ${group.items
                .map(
                  (item) => `
                <li class="menu-item-row">
                  <div class="menu-item-row__left">
                    ${dietaryMarkHtml(item.dietary)}
                    <div class="menu-item-row__info">
                      <div class="menu-item-row__top">
                        <h4 class="menu-item-row__name">${escapeHtml(item.name)}</h4>
                        <span class="menu-item-row__price tabular-nums">${formatINR(item.price)}</span>
                      </div>
                      ${
                        item.description
                          ? `<p class="menu-item-row__desc">${escapeHtml(item.description)}</p>`
                          : ''
                      }
                    </div>
                  </div>
                  ${
                    item.image
                      ? `
                    <div class="menu-item-row__thumb">
                      <img
                        src="${escapeHtml(item.image)}"
                        alt="${escapeHtml(item.name)}"
                        loading="lazy"
                        decoding="async"
                        referrerpolicy="no-referrer"
                      />
                    </div>`
                      : ''
                  }
                </li>
              `
                )
                .join('')}
            </ul>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  };

  const setPrintPreview = (next) => {
    printPreview = next;
    section.setAttribute('data-print-preview', next ? 'true' : 'false');
    if (backToTopBtn && next) {
      backToTopBtn.classList.remove('is-visible');
    }
  };

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value;
      renderAll();
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      query = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      renderAll();
    });
  }

  if (togglePrintBtn) {
    togglePrintBtn.addEventListener('click', () => setPrintPreview(true));
  }

  if (exitPrintBtn) {
    exitPrintBtn.addEventListener('click', () => setPrintPreview(false));
  }

  printButtons.forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  // Floating Back-to-Top button on long menu scroll
  if (backToTopBtn) {
    let rafId = 0;
    const syncTopBtn = () => {
      rafId = 0;
      const shouldShow = !printPreview && window.scrollY > 720;
      backToTopBtn.classList.toggle('is-visible', shouldShow);
    };
    window.addEventListener(
      'scroll',
      () => {
        if (rafId === 0) rafId = window.requestAnimationFrame(syncTopBtn);
      },
      { passive: true }
    );
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
  }

  renderAll();
}

document.addEventListener('DOMContentLoaded', () => {
  initMenuPage();
  initChrome({ page: 'menu', solidHeader: true });
});
