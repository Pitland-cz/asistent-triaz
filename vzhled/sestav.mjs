/* Přeloží styl.css (Tailwind) a vloží ho i s ikonami Lucide do ../index.html.
   Spuštění: ve složce vzhled `npm i && npm run sestav`. Jde pouštět opakovaně. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tady = path.dirname(fileURLToPath(import.meta.url)), cil = path.join(tady, '..', 'index.html');
let html = fs.readFileSync(cil, 'utf8');

/* Tailwind čte jen značky a skript, ne už jednou vložené styly */
const sablona = path.join(tady, '.sablona.html'), ven = path.join(tady, '.styl.css');
fs.writeFileSync(sablona, html.replace(/<style>[\s\S]*?<\/style>/, ''));
execFileSync(path.join(tady, 'node_modules', '.bin', 'tailwindcss'), ['-i', path.join(tady, 'styl.css'), '-o', ven, '--minify'], { cwd: tady, stdio: ['ignore', 'ignore', 'inherit'] });
const css = fs.readFileSync(ven, 'utf8').trim().replace(/\}(?!\})/g, '}\n');   /* jedno pravidlo na řádek, ať se v souboru dá číst */
fs.rmSync(sablona); fs.rmSync(ven);
html = html.replace(/<style>[\s\S]*?<\/style>/, () => `<style>\n/* sestaveno z vzhled/styl.css, ruční změny tady přepíše příští sestavení */\n${css}\n</style>`);

/* ikony: každá, kterou stránka někde jmenuje */
const jmena = new Set();
for (const v of [/\bic\('([a-z0-9-]+)'/g, /href="#i-([a-z0-9-]+)"/g, /\b(?:znak|ikona): '([a-z0-9-]+)'/g]) for (const m of html.matchAll(v)) jmena.add(m[1]);
const m = html.match(/const IKO = \{([^}]*)\}/); if (m) for (const x of m[1].matchAll(/'([a-z0-9-]+)'/g)) jmena.add(x[1]);
const arch = [...jmena].sort().map(n => {
  const s = fs.readFileSync(path.join(tady, 'node_modules', 'lucide-static', 'icons', n + '.svg'), 'utf8');
  return `<symbol id="i-${n}" viewBox="0 0 24 24">${s.replace(/^[\s\S]*?<svg[\s\S]*?>/, '').replace('</svg>', '').replace(/\s*\n\s*/g, '')}</symbol>`;
}).join('\n');
html = html.replace(/<!--ikony-->[\s\S]*?<!--\/ikony-->/, () => `<!--ikony-->\n<svg width="0" height="0" style="position:absolute" aria-hidden="true"><!-- Lucide, licence ISC -->\n${arch}\n</svg>\n<!--/ikony-->`);
fs.writeFileSync(cil, html);
console.log(`Hotovo: styly ${Math.round(css.length / 1024)} kB, ikon ${jmena.size}, stránka ${Math.round(html.length / 1024)} kB`);
