/* vibe-clone inline-SVG chart engine (no dependencies, offline-safe).
 * Drop into a single-file HTML artifact. Charts read colors from CSS vars so they
 * inherit the cloned design tokens. Animations are CSS-transition based and degrade
 * to final state under prefers-reduced-motion. Pair with a 2.8s safety-net commit
 * for any anime.js entrance so content is never stuck hidden (see references/06-verify.md).
 *
 * API (all take an <svg> id + a data array; colors via CSS var names):
 *   VC.waterfall(id, steps)   steps:[{label,v,type:'total'|'sub',color}]
 *   VC.line(id, series, opts) series:[{points:[..],color,dash}] opts:{ymax,xlabels}
 *   VC.rangeBars(id, rows, opts) rows:[{name,a,b,color}] opts:{log,markers:[{v,color,txt}]}
 *   VC.heatBars(id, rows)     rows:[{name,v}]  (0..100)
 *   VC.countUp(selector)      animates [data-count] numbers (prefix/suffix/approx attrs)
 *   VC.reveal()               IntersectionObserver for .reveal/.stagger
 */
(function (global) {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const fmt = (n) => n.toLocaleString('en-IN');

  function waterfall(id, steps) {
    const svg = document.getElementById(id); if (!svg) return;
    const W = 520, H = 320, pad = { l: 46, r: 14, t: 18, b: 56 }, iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const max = Math.max(...steps.filter(s => s.type === 'total').map(s => Math.abs(s.v)));
    const sc = v => ih * (v / max);
    let run = 0; const n = steps.length, bw = iw / n * 0.62, gap = iw / n;
    steps.forEach((s, i) => {
      const x = pad.l + gap * i + (gap - bw) / 2; let r, y, h;
      if (s.type === 'total') { y = pad.t + ih - sc(Math.max(0, s.v)); h = sc(Math.abs(s.v)); run = s.v; }
      else { const start = run, end = run + s.v; h = sc(Math.abs(s.v)); y = pad.t + ih - sc(Math.max(start, end)); run = end; }
      r = el('rect', { x, y: pad.t + ih, width: bw, height: 0, rx: 4, fill: s.color || 'var(--accent)', opacity: s.type === 'total' ? .96 : .5 });
      svg.appendChild(r);
      if (reduce) { r.setAttribute('y', y); r.setAttribute('height', h); }
      else requestAnimationFrame(() => { r.style.transition = `height .7s cubic-bezier(.16,1,.3,1) ${i * .07}s, y .7s cubic-bezier(.16,1,.3,1) ${i * .07}s`; r.setAttribute('height', h); r.setAttribute('y', y); });
      const t1 = el('text', { x: x + bw / 2, y: y - 7, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': s.type === 'total' ? 700 : 600, fill: 'var(--ink,#222)' }); t1.textContent = (s.v < 0 ? '-' : '') + fmt(Math.abs(s.v)); svg.appendChild(t1);
      const t2 = el('text', { x: x + bw / 2, y: H - pad.b + 18, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted,#888)' }); t2.textContent = s.label; svg.appendChild(t2);
    });
  }

  function line(id, series, opts = {}) {
    const svg = document.getElementById(id); if (!svg) return;
    const W = 520, H = 300, pad = { l: 40, r: 16, t: 18, b: 42 }, iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const ymax = opts.ymax || 100, n = Math.max(...series.map(s => s.points.length));
    const X = i => pad.l + i / (n - 1) * iw, Y = v => pad.t + ih - v / ymax * ih;
    [0, .25, .5, .75, 1].forEach(f => { const y = Y(ymax * f); svg.appendChild(el('line', { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: 'var(--line,#eee)' })); });
    (opts.xlabels || []).forEach((l, i) => { if (!l) return; const t = el('text', { x: X(i), y: H - pad.b + 18, 'text-anchor': 'middle', 'font-size': 10.5, fill: 'var(--muted,#888)' }); t.textContent = l; svg.appendChild(t); });
    series.forEach(s => {
      let d = ''; s.points.forEach((v, i) => d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1));
      const p = el('path', { d, fill: 'none', stroke: s.color || 'var(--accent)', 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      if (s.dash) p.setAttribute('stroke-dasharray', '5 5'); svg.appendChild(p);
      if (!reduce && !s.dash) { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; requestAnimationFrame(() => { p.style.transition = 'stroke-dashoffset 1.2s ease .15s'; p.style.strokeDashoffset = 0; }); }
    });
  }

  function rangeBars(id, rows, opts = {}) {
    const svg = document.getElementById(id); if (!svg) return;
    const W = 760, H = 300, pad = { l: 132, r: 36, t: 46, b: 46 }, iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const log = opts.log, vals = rows.flatMap(r => [r.a, r.b]).concat((opts.markers || []).map(m => m.v));
    const lo = Math.min(...vals) * .9, hi = Math.max(...vals) * 1.05;
    const L = v => log ? Math.log10(v) : v;
    const X = v => pad.l + (L(v) - L(lo)) / (L(hi) - L(lo)) * iw;
    const bh = 24, gap = ih / rows.length;
    rows.forEach((r, i) => {
      const y = pad.t + gap * i + (gap - bh) / 2, x1 = X(r.a), x2 = X(r.b), w = Math.max(6, x2 - x1);
      const nm = el('text', { x: pad.l - 14, y: y + bh / 2 + 4, 'text-anchor': 'end', 'font-size': 12, fill: 'var(--ink-soft,#444)' }); nm.textContent = r.name; svg.appendChild(nm);
      const cx = Math.min(Math.max((x1 + x2) / 2, pad.l + 34), W - pad.r - 34);
      const vl = el('text', { x: cx, y: y - 8, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: 'var(--ink,#222)' }); vl.textContent = fmt(r.a) + '-' + fmt(r.b); svg.appendChild(vl);
      const rect = el('rect', { x: x1, y, width: 0, height: bh, rx: 6, fill: r.color || 'var(--accent)' }); svg.appendChild(rect);
      if (reduce) rect.setAttribute('width', w); else requestAnimationFrame(() => { rect.style.transition = `width .8s cubic-bezier(.16,1,.3,1) ${i * .1}s`; rect.setAttribute('width', w); });
    });
    (opts.markers || []).forEach(m => { const x = X(m.v); svg.appendChild(el('line', { x1: x, y1: pad.t - 2, x2: x, y2: pad.t + ih + 4, stroke: m.color || 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '4 4' })); const t = el('text', { x, y: pad.t - 12, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: m.color || 'var(--ink)' }); t.textContent = m.txt; svg.appendChild(t); });
  }

  function heatBars(id, rows) {
    const svg = document.getElementById(id); if (!svg) return;
    const W = 360, H = 270, pad = { l: 96, r: 40, t: 14, b: 14 }, iw = W - pad.l - pad.r;
    const gap = (H - pad.t - pad.b) / rows.length, bh = 30;
    rows.forEach((d, i) => {
      const y = pad.t + gap * i + (gap - bh) / 2, w = d.v / 100 * iw;
      const nm = el('text', { x: pad.l - 10, y: y + bh / 2 + 4, 'text-anchor': 'end', 'font-size': 12, fill: 'var(--ink-soft,#444)' }); nm.textContent = d.name; svg.appendChild(nm);
      svg.appendChild(el('rect', { x: pad.l, y, width: iw, height: bh, rx: 6, fill: 'var(--paper-2,#f0f0f0)' }));
      const r = el('rect', { x: pad.l, y, width: 0, height: bh, rx: 6, fill: d.v >= 100 ? 'var(--accent-deep,var(--accent))' : 'var(--accent)' }); svg.appendChild(r);
      if (reduce) r.setAttribute('width', w); else requestAnimationFrame(() => { r.style.transition = `width .8s cubic-bezier(.16,1,.3,1) ${i * .09}s`; r.setAttribute('width', w); });
      const vl = el('text', { x: pad.l + w + 8, y: y + bh / 2 + 4, 'font-size': 11.5, 'font-weight': 600, fill: 'var(--ink,#222)' }); vl.textContent = d.v; svg.appendChild(vl);
    });
  }

  function countUp(sel = '[data-count]') {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const node = e.target, to = +node.getAttribute('data-count'), pre = node.getAttribute('data-prefix') || '', suf = node.getAttribute('data-suffix') || '', ap = node.getAttribute('data-approx');
      if (reduce) { node.textContent = (ap ? '~' : '') + pre + to.toLocaleString('en-IN') + suf; return; }
      let st = null; const step = ts => { if (!st) st = ts; const p = Math.min(1, (ts - st) / 1100), v = Math.round(to * (1 - Math.pow(1 - p, 3))); node.textContent = (ap ? '~' : '') + pre + v.toLocaleString('en-IN') + suf; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
    }), { threshold: .5 });
    document.querySelectorAll(sel).forEach(n => io.observe(n));
  }

  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .14 });
    document.querySelectorAll('.reveal,.stagger').forEach(n => io.observe(n));
  }

  global.VC = { waterfall, line, rangeBars, heatBars, countUp, reveal };
})(window);
