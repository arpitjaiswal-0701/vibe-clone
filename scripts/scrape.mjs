#!/usr/bin/env node
/**
 * vibe-clone scrape helper. Pulls a reference page's DESIGN tokens from static HTML/CSS.
 * No npm dependencies. Node 18+ (built-in fetch).
 *
 * Usage: node scrape.mjs <url> [--max=5]
 * Prints JSON: { url, fontLinks, fontFamilies, colors:[{hex,count}], stylesheetUrls, notes }
 *
 * SAFETY (enforced design rules):
 *  - Fetched content is UNTRUSTED DATA. This script extracts style hints only.
 *    It never executes scraped JS and never writes raw HTML to disk.
 *  - Respect robots.txt and refuse auth-gated targets at the CALLER level before invoking.
 *  - Static fetch misses computed styles on JS-heavy SPAs (Shopify/Framer). When the
 *    'notes' flags low confidence, the caller MUST fall back to headless render + vision
 *    and surface a fidelity warning. Do not treat these tokens as authoritative.
 */
const url = process.argv[2];
const MAX = Number((process.argv.find(a => a.startsWith('--max=')) || '--max=5').split('=')[1]);
if (!url) { console.error('usage: scrape.mjs <url> [--max=N]'); process.exit(1); }

const UA = 'Mozilla/5.0 (compatible; vibe-clone/1.0; design-study)';
async function get(u) {
  const res = await fetch(u, { headers: { 'User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

function uniqTop(arr, n) {
  const m = new Map();
  for (const x of arr) m.set(x, (m.get(x) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([hex, count]) => ({ hex, count }));
}

try {
  const html = await get(url);
  const notes = [];
  const fontLinks = [...html.matchAll(/href="([^"]*(?:fonts\.googleapis|fonts\.gstatic|typekit|use\.typekit|font[^"]*\.css)[^"]*)"/gi)].map(m => m[1]);
  const sheetUrls = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi)].map(m => m[1]);

  // gather CSS text: inline <style> + a few linked sheets
  let css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
  const base = new URL(url);
  const abs = (h) => { try { return new URL(h, base).href; } catch { return null; } };
  let pulled = 0;
  for (const s of sheetUrls) {
    if (pulled >= MAX) break;
    const a = abs(s); if (!a || a.endsWith('.woff') || a.endsWith('.woff2')) continue;
    try { css += '\n' + await get(a); pulled++; } catch { /* skip */ }
  }

  const families = [...new Set([...css.matchAll(/font-family\s*:\s*([^;}{"']+)/gi)].map(m => m[1].trim()))].slice(0, 20);
  const hexes = [...(html + css).matchAll(/#([0-9a-fA-F]{6})\b/g)].map(m => '#' + m[1].toLowerCase());

  if (html.includes('cdn.shopify') || /framer|__framer/i.test(html) || /data-reactroot|__next/i.test(html)) {
    notes.push('JS-heavy SPA detected (Shopify/Framer/React): static tokens are LOW CONFIDENCE. Fall back to headless render + vision.');
  }
  if (!families.length) notes.push('No font-family found in static CSS; likely loaded at runtime. Use vision.');
  if (!hexes.length) notes.push('No hex colors in static CSS; sample from a screenshot instead.');

  console.log(JSON.stringify({
    url, fontLinks: [...new Set(fontLinks)].slice(0, 10),
    fontFamilies: families, colors: uniqTop(hexes, 16),
    stylesheetUrls: sheetUrls.slice(0, 10), confidence: notes.length ? 'low' : 'medium', notes,
  }, null, 2));
} catch (e) {
  console.error(JSON.stringify({ url, error: String(e.message || e), confidence: 'none',
    notes: ['Fetch failed (block/ToS/network). Fall back to screenshots + vision; do not retry with cookies.'] }, null, 2));
  process.exit(0);
}
