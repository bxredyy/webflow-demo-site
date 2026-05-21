import { promises as fs } from 'fs';
import path from 'path';
import url from 'url';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const exts = new Set(['.html', '.css', '.js']);
const fontLinkRegex = /<link\b[^>]*href\s*=\s*["']assets\/fonts\/[^"'>]*["'][^>]*>/gi;
const underscoreRegex = /_assets\//g;
const replacementTag = '<link href="assets/fonts/google-fonts.css" rel="stylesheet" />';

async function walk(dir) {
  const dirents = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    dirents.map(async (d) => {
      const res = path.resolve(dir, d.name);
      if (d.isDirectory()) return walk(res);
      return res;
    })
  );
  return files.flat();
}

async function processFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!exts.has(ext)) return null;

  let content = await fs.readFile(filePath, 'utf8');
  let fontFixes = 0;
  let underscoreFixes = 0;

  if (ext === '.html') {
    const matches = content.match(fontLinkRegex);
    fontFixes = matches ? matches.length : 0;
    if (fontFixes > 0) {
      content = content.replace(fontLinkRegex, replacementTag);
    }
  }

  const underscoreMatches = content.match(underscoreRegex);
  underscoreFixes = underscoreMatches ? underscoreMatches.length : 0;
  if (underscoreFixes > 0) {
    content = content.replace(underscoreRegex, 'assets/');
  }

  if (fontFixes > 0 || underscoreFixes > 0) {
    await fs.writeFile(filePath, content, 'utf8');
    const rel = path.relative(repoRoot, filePath) || path.basename(filePath);
    return { file: rel.replace(/\\/g, '/'), fontFixes, underscoreFixes };
  }
  return null;
}

async function main() {
  const all = await walk(repoRoot);
  const targets = all.filter((f) => exts.has(path.extname(f).toLowerCase()));
  const results = [];
  for (const f of targets) {
    const r = await processFile(f);
    if (r) results.push(r);
  }
  // Print clean table (TSV)
  console.log('file\tfont_fixes\tunderscore_fixes');
  for (const r of results.sort((a, b) => a.file.localeCompare(b.file))) {
    console.log(`${r.file}\t${r.fontFixes}\t${r.underscoreFixes}`);
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});




