#!/usr/bin/env node
/**
 * vibe-clone render helper. Cross-platform headless screenshot via system Chrome/Edge.
 * No npm dependencies. Node 18+.
 *
 * Usage:
 *   node render.mjs <file-or-url> <out.png> [--w=1280] [--h=900] [--full] [--settle]
 *
 * --full    : tall window to capture more of the page (set --h large).
 * --settle  : write a temp preview copy of a LOCAL html file with infinite CSS
 *             animations disabled and scroll-reveal forced visible, so a static
 *             screenshot captures the settled end-state (headless cannot play
 *             requestAnimationFrame / anime.js timelines under virtual-time).
 *
 * Exit codes: 0 ok; 2 no browser found; 3 render failed.
 * NOTE: motion is NEVER verified by this tool. Treat captures as static-layout only.
 */
import { existsSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { platform } from 'node:os';
import { resolve, dirname, join } from 'node:path';

function findBrowser() {
  const envB = process.env.VIBE_CLONE_BROWSER;
  if (envB && existsSync(envB)) return envB;
  const p = platform();
  const cands = p === 'win32' ? [
    `${process.env['ProgramFiles']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['ProgramFiles(x86)']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['LOCALAPPDATA']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['ProgramFiles(x86)']}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${process.env['ProgramFiles']}\\Microsoft\\Edge\\Application\\msedge.exe`,
  ] : p === 'darwin' ? [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ] : [
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium',
    '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge', '/snap/bin/chromium',
  ];
  for (const c of cands) { try { if (c && existsSync(c)) return c; } catch {} }
  for (const name of ['google-chrome','chromium','chromium-browser','microsoft-edge','chrome']) {
    const which = spawnSync(p === 'win32' ? 'where' : 'which', [name], { encoding: 'utf8' });
    if (which.status === 0 && which.stdout.trim()) return which.stdout.trim().split(/\r?\n/)[0];
  }
  return null;
}

function arg(name, def) {
  const hit = process.argv.find(a => a.startsWith(`--${name}=`));
  return hit ? hit.split('=')[1] : def;
}
const has = (name) => process.argv.includes(`--${name}`);

const input = process.argv[2];
const out = process.argv[3];
if (!input || !out) { console.error('usage: render.mjs <file-or-url> <out.png> [--w=] [--h=] [--full] [--settle]'); process.exit(1); }

const W = arg('w', '1280');
let H = arg('h', has('full') ? '6000' : '900');

const browser = findBrowser();
if (!browser) {
  console.error('NO_BROWSER: no Chrome/Edge/Chromium found. Set VIBE_CLONE_BROWSER, or run in no-render mode.');
  process.exit(2);
}

let target = input;
if (has('settle') && !/^https?:/i.test(input) && existsSync(input)) {
  let html = readFileSync(input, 'utf8');
  html = html.replace(/animation\s*:\s*[^;}"']*infinite[^;}"']*/gi, 'animation:none');
  html = html.replace(/<\/head>/i,
    '<style>.reveal,.stagger>*{opacity:1!important;transform:none!important}</style></head>');
  const prev = join(dirname(resolve(input)), '.vibe-clone-preview.html');
  writeFileSync(prev, html);
  target = prev;
}
const url = /^https?:/i.test(target) ? target : 'file://' + resolve(target).replace(/\\/g, '/');

const args = [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--virtual-time-budget=6000', `--window-size=${W},${H}`, `--screenshot=${out}`, url,
];
const r = spawnSync(browser, args, { encoding: 'utf8', timeout: 90000 });
if (existsSync(out) && statSync(out).size > 0) {
  console.log(`OK ${out} (${statSync(out).size} bytes) via ${browser}`);
  process.exit(0);
}
console.error('RENDER_FAILED', r.status, (r.stderr || '').slice(0, 400));
process.exit(3);
