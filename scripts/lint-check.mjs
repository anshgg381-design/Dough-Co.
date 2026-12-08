import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const errors = [];

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, exts, out);
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

const jsFiles = [
  ...walkFiles(path.join(ROOT, 'js'), ['.js', '.mjs']),
  ...walkFiles(path.join(ROOT, 'scripts'), ['.js', '.mjs']),
  ...walkFiles(path.join(ROOT, 'tests'), ['.js', '.mjs']),
  path.join(ROOT, 'server.mjs'),
].filter((f) => fs.existsSync(f));

for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    errors.push(`Syntax error in ${path.relative(ROOT, file)}: ${err.stderr?.toString() || err.message}`);
  }

  const src = fs.readFileSync(file, 'utf8');
  if (
    /from\s+['"](?:react|next|motion|lucide-react|@vis\.gl\/react-google-maps)/.test(
      src
    )
  ) {
    errors.push(`Forbidden framework import in ${path.relative(ROOT, file)}`);
  }
}

// Verify zero .ts, .tsx, or .jsx files exist anywhere in workspace
const legacySources = walkFiles(ROOT, ['.ts', '.tsx', '.jsx']);
for (const file of legacySources) {
  errors.push(`Unexpected TypeScript/JSX file found: ${path.relative(ROOT, file)}`);
}

if (errors.length > 0) {
  console.error('Static lint verification failed:\n' + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Static lint passed: ${jsFiles.length} JavaScript modules checked with zero syntax or framework errors.`);
