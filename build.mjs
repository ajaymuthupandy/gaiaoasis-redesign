// Assembles src/pages/*.html with the shared partials into static pages at the project root.
// Usage: node build.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const partials = {
  head: read('./src/partials/head.html'),
  header: read('./src/partials/header.html'),
  footer: read('./src/partials/footer.html'),
};
const sizes = JSON.parse(read('./src/images.json'));

const ARROW = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg>';

// {{img name "alt" [eager] [sizes="..."] [class="..."]}}
function img(_, name, alt, opts = '') {
  const full = sizes[name];
  if (!full) throw new Error(`Unknown image: ${name}`);
  const eager = /\beager\b/.test(opts);
  const sizesAttr = (opts.match(/sizes="([^"]*)"/) || [])[1] || '(min-width: 900px) 50vw, 100vw';
  const cls = (opts.match(/class="([^"]*)"/) || [])[1];
  const small = sizes[`${name}-800`];
  const srcset = small
    ? ` srcset="assets/img/${name}-800.webp 800w, assets/img/${name}.webp ${full[0]}w" sizes="${sizesAttr}"`
    : '';
  return `<img src="assets/img/${name}.webp"${srcset} width="${full[0]}" height="${full[1]}" alt="${alt}"`
    + `${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

for (const file of readdirSync(new URL('./src/pages/', import.meta.url))) {
  if (!file.endsWith('.html')) continue;
  let src = read(`./src/pages/${file}`);
  const meta = JSON.parse(src.match(/^<!--meta\s*([\s\S]*?)-->/)[1]);
  src = src.replace(/^<!--meta[\s\S]*?-->\s*/, '');

  let header = partials.header.replaceAll(`href="${file}"`, `href="${file}" aria-current="page"`);
  let html = partials.head + header + src + partials.footer;

  html = html
    .replace(/\{\{img ([\w-]+) "([^"]*)"((?: [^}]*)?)\}\}/g, img)
    .replaceAll('{{arrow}}', ARROW)
    .replace(/\{\{(\w+)\}\}/g, (m, key) => (key in meta ? meta[key] : ''));

  writeFileSync(new URL(`./${file}`, import.meta.url), html);
  console.log('built', file);
}
