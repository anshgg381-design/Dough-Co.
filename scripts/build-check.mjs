import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];

const REQUIRED_FILES = [
  'index.html',
  'menu.html',
  '404.html',
  'css/tokens.css',
  'css/components.css',
  'css/sections.css',
  'css/menu.css',
  'js/data/site-config.js',
  'js/data/menu-data.js',
  'js/data/reviews-data.js',
  'js/data/instagram-data.js',
  'js/lib/hours.js',
  'js/lib/menu-utils.js',
  'js/lib/icons.js',
  'js/ui/chrome.js',
  'js/pages/home.js',
  'js/pages/menu.js',
  'server.mjs',
];

for (const rel of REQUIRED_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing required static file: ${rel}`);
  }
}

// Verify zero legacy Next.js / React / TypeScript files remain
const FORBIDDEN_PATHS = [
  'app',
  'components',
  'next.config.ts',
  'next.config.mjs',
  'tsconfig.json',
  'postcss.config.mjs',
  'eslint.config.mjs',
];

for (const rel of FORBIDDEN_PATHS) {
  if (fs.existsSync(path.join(ROOT, rel))) {
    errors.push(`Legacy framework artifact still exists: ${rel}`);
  }
}

// Verify every local asset, CSS, and JS reference in HTML files resolves on disk
const HTML_PAGES = ['index.html', 'menu.html', '404.html'];
const ATTR_REGEX = /(?:src|href)="([^"]+)"/g;

for (const htmlFile of HTML_PAGES) {
  const full = path.join(ROOT, htmlFile);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, 'utf8');
  let match;
  while ((match = ATTR_REGEX.exec(content)) !== null) {
    const ref = match[1];
    if (
      ref.startsWith('http://') ||
      ref.startsWith('https://') ||
      ref.startsWith('tel:') ||
      ref.startsWith('mailto:') ||
      ref.startsWith('#') ||
      ref.startsWith('data:')
    ) {
      continue;
    }
    const cleanRef = ref.split('?')[0].split('#')[0];
    if (!cleanRef) continue;
    const resolved = path.join(ROOT, cleanRef);
    if (!fs.existsSync(resolved)) {
      errors.push(`Broken local reference in ${htmlFile}: ${ref}`);
    }
  }
}

// Verify package.json has zero runtime or dev dependencies
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const depCount = Object.keys(pkg.dependencies || {}).length;
const devDepCount = Object.keys(pkg.devDependencies || {}).length;
if (depCount > 0 || devDepCount > 0) {
  errors.push(
    `Expected zero framework dependencies in package.json (found ${depCount} dependencies, ${devDepCount} devDependencies)`
  );
}

if (errors.length > 0) {
  console.error('Static build verification failed:\n' + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(
  `Static build check passed: ${REQUIRED_FILES.length} core files verified, all HTML links/assets resolved, zero framework dependencies.`
);
