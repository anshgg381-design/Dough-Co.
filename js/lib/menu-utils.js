export function formatINR(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function matchesDietaryFilter(dietary, filter) {
  if (filter === 'all') return true;
  if (filter === 'veg') return dietary === 'veg';
  return dietary === 'non-veg' || dietary === 'egg';
}

export function filterMenuItems(items, state) {
  const normalizedQuery = (state.query || '').trim().toLowerCase();

  return items.filter((item) => {
    if (state.category !== 'all' && item.category !== state.category) {
      return false;
    }

    if (!matchesDietaryFilter(item.dietary, state.dietary)) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchable =
        `${item.name} ${item.description} ${item.subCategory} ${item.categoryLabel}`.toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function groupMenuBySubCategory(items) {
  const order = [];
  const map = new Map();

  for (const item of items) {
    const existing = map.get(item.subCategory);
    if (existing) {
      existing.push(item);
    } else {
      order.push(item.subCategory);
      map.set(item.subCategory, [item]);
    }
  }

  return order.map((subCategory) => ({
    subCategory,
    items: map.get(subCategory) ?? [],
  }));
}

export const FEATURED_DISH_IDS = [
  'burrata-and-rocket-salad',
  'chicken-bolognese-pasta',
  'signature-portobello-fries',
  'penne-alfredo-pasta',
  'wild-mushroom-arancini',
  'cajun-chicken-popcorn',
];

export function getFeaturedDishesWithImages(items) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const featured = [];

  for (const id of FEATURED_DISH_IDS) {
    const match = byId.get(id);
    if (match && match.image) {
      featured.push(match);
    }
  }

  return featured;
}

const VALID_CATEGORIES = new Set([
  'all',
  'pizzas',
  'tacos',
  'pastas',
  'plates',
  'burgers',
  'drinks',
]);

export function parseMenuCategoryParam(value) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw && VALID_CATEGORIES.has(raw)) {
    return raw;
  }
  return 'all';
}

export function getCategoryCounts(items) {
  const counts = {
    all: items.length,
    pizzas: 0,
    tacos: 0,
    pastas: 0,
    plates: 0,
    burgers: 0,
    drinks: 0,
  };

  for (const item of items) {
    if (Object.prototype.hasOwnProperty.call(counts, item.category)) {
      counts[item.category] += 1;
    }
  }

  return counts;
}

export function getCategoryHighlights(items, category, limit = 3) {
  const inCategory = items.filter((item) => item.category === category);
  const withPhotos = inCategory.filter((item) => Boolean(item.image));
  const rest = inCategory.filter((item) => !item.image);
  return [...withPhotos, ...rest].slice(0, limit);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
