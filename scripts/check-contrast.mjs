/**
 * WCAG 2.x AA contrast check for HydroTrack's colour tokens.
 *
 *   node scripts/check-contrast.mjs          (or: npm run check:contrast)
 *
 * Reads the real colours from tailwind.config.js, composites translucent
 * backgrounds (the app uses a lot of rgba tints), and fails with exit code 1
 * if any text/background pair drops below its minimum ratio.
 *
 * Minimums:  4.5 normal text · 3 large text (>=24px, or >=18.66px bold) · 3 icons / graphics
 */
import config from '../tailwind.config.js';

const C = config.theme.extend.colors;

/* ---------- colour maths ---------- */
function parse(c) {
  if (c.startsWith('#')) {
    const h = c.slice(1);
    const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)).concat(1);
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) throw new Error(`Cannot parse colour: ${c}`);
  const [r, g, b, a = 1] = m[1].split(',').map(Number);
  return [r, g, b, a];
}
const over = (top, bottom) => {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1);
};
/* stack: bottom-most first, e.g. ['#fff', fill2, chipBg] */
const flatten = (stack) => stack.map(parse).reduce((under, layer) => over(layer, under));
const lum = ([r, g, b]) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (fg, bgStack) => {
  const bg = flatten(bgStack);
  const fgc = over(parse(fg), bg);
  const [a, b] = [lum(fgc), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
};

/* ---------- surfaces text can sit on ---------- */
const WHITE = '#ffffff';
const CANVAS = C.canvas;
const fill = C.fill;
const S = {
  white:        [WHITE],
  canvas:       [CANVAS],
  'table head': [WHITE, fill[2]],          // <thead> bg-fill-2
  'footer bar': [WHITE, fill[1]],          // pagination bg-fill-1
  'hover row':  [WHITE, fill[2]],          // hover:bg-fill-2
  'hover canvas': [CANVAS, fill[2]],
  'field':      [WHITE, fill[1]],          // FloatingInput bg-fill-1
};
const SOFT = (c) => ({
  ok: C.ok.soft, warn: C.warn.soft, leak: C.leak.soft, off: C.off.soft, night: C.night.soft, teal: C.teal.soft,
}[c]);
const PANEL = { ok: '#f1faf4', warn: '#fff8ec', leak: '#fff2f1', off: '#f5f5f7', teal: '#f0f7ff' }; // .panel-* in index.css

const checks = [];
const add = (label, fg, bgs, min = 4.5) => bgs.forEach(([bgName, stack]) => checks.push({ label, fg, bgName, stack, min }));
const neutralSurfaces = Object.entries(S);

/* neutral text hierarchy */
for (const k of ['DEFAULT', '2', 'muted', 'subtle']) {
  add(`text-fg${k === 'DEFAULT' ? '' : '-' + k}`, C.fg[k], neutralSurfaces);
}
/* fg-faint is no longer used for text; it must still be fine for decorative icons (3:1) */
add('fg-faint (icons only)', C.fg.faint, [['white', S.white], ['canvas', S.canvas]], 3);

/* accent text (links, active nav, eyebrow) */
add('text-teal-300 (links)', C.teal[300], [
  ...neutralSurfaces,
  ['on teal-soft / white',  [WHITE, C.teal.soft]],
  ['on teal-soft / canvas', [CANVAS, C.teal.soft]],
  ['on panel-info',         [PANEL.teal, C.teal.soft]],
]);
add('text-teal-200 (hover)', C.teal[200], neutralSurfaces);

/* status chips + banners: text colour on its own tint, on white / canvas / same-hue panel */
for (const s of ['ok', 'warn', 'leak', 'off', 'night']) {
  const fg = C[s].fg;
  const soft = C[s].soft;
  add(`${s} text`, fg, [
    ['chip on white',         [WHITE, soft]],
    ['chip on canvas',        [CANVAS, soft]],
    ['chip in tinted row',    [WHITE, soft, soft]],
    ['chip on hover row',     [WHITE, fill[2], soft]],
    ...(PANEL[s] ? [[`on .panel-${s}`, [PANEL[s]]], [`chip on .panel-${s}`, [PANEL[s], soft]]] : []),
  ]);
}
add('teal chip text', C.teal[300], [['chip on tinted row', [WHITE, C.teal.soft, C.teal.soft]]]);

/* white text on solid fills */
add('white on btn-primary', '#ffffff', [['bg', [C.teal[300]]]]);
add('white on btn-primary :hover', '#ffffff', [['bg', ['#0058b0']]]);
add('white on btn-danger', '#ffffff', [['bg', [C.leak.fg]]]);
add('white on btn-danger :hover', '#ffffff', [['bg', ['#b80012']]]);
add('white on avatar / step badge', '#ffffff', [['bg', [C.teal[500]]]], 3);   // 25px bold = large text
add('white on leak icon tile', '#ffffff', [['bg', [C.leak.DEFAULT]]], 3);
add('white on warn icon tile', '#ffffff', [['bg', [C.warn.fg]]], 3);
add('white on offline icon tile', '#ffffff', [['bg', [C.off.DEFAULT]]], 3);
add('switch ON track vs card', C.teal[500], [['white', S.white]], 3);
add('switch OFF track vs card', C.off.DEFAULT, [['white', S.white]], 3);

/* landing page dark section */
add('hero dark: body text', '#d2d2d7', [['black', ['#000000']]]);
add('hero dark: link blue',  '#64b5ff', [['black', ['#000000']]]);

/* charts (graphical objects need 3:1) */
add('chart bar (past)',  C.chart.bar,   [['white', S.white]], 3);
add('chart bar (hover)', C.chart['bar-hover'], [['white', S.white]], 3);
add('chart bar (now)',   C.chart.now,   [['white', S.white]], 3);
add('chart tick text',   C.fg.muted, [['white', S.white]]);

/* emails: dark theme card #0f1424 on page #0b0e19 */
const EMAIL_CARD = '#0f1424';
for (const [name, fg] of Object.entries({ body: '#b8c2e0', label: '#9fb0dc', footer: '#8fa2d8', /* keep in sync with dispatcher/email-templates.mjs */ heading: '#edf0f7', eyebrow: '#33ffe0', accent: '#00ffd9' })) {
  add(`email ${name}`, fg, [['card', [EMAIL_CARD]]]);
}
add('email button text', '#00241e', [['button', ['#00ffd9']]]);

/* ---------- run ---------- */
let failed = 0;
const rows = checks.map((c) => {
  const r = ratio(c.fg, c.stack);
  const ok = r >= c.min - 1e-9;
  if (!ok) failed += 1;
  return { ...c, r, ok };
});
const verbose = process.argv.includes('--all');
for (const r of rows) {
  if (!verbose && r.ok) continue;
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.r.toFixed(2).padStart(5)}:1  (min ${r.min})  ${r.label}  —  ${r.bgName}`);
}
console.log(`\n${rows.length - failed}/${rows.length} pairs pass${failed ? `, ${failed} FAIL` : ''}.`);
if (!verbose && !failed) console.log('(use --all to list every pair)');
process.exit(failed ? 1 : 0);
