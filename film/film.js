// One vertical, every layer: KPMG ME Technology capability film.
// Swiss grid and motion grammar (snaps on the beat, clip reveals, knife cuts) in KPMG colours, at the user's direction:
// KPMG blue page, white type, one deck colour per capability, the white KPMG mark at the end.
// Picture = render(t), cut to "Brand New Beginning" (Oman, Epidemic Sound), 120 BPM. Times below are written in the layout's reference beats
// (b(n): n beats of 60/122 s, the pace the user approved) and snapped to the track's sixteenth-note grid.
import { clamp, lerp, seg, E, snap, lin, steps } from './ease.js';

export const BPM = 120, B = 60 / BPM, BARL = 4 * B;
const REF = 60 / 122, G16 = B / 4;
const b = n => { const q = Math.round(n * REF / G16) * G16; return n > 0 && q === 0 ? G16 : q; };
const E8 = B / 2, E16 = B / 4;

// ---------- palette (TEch Services 1.pptx theme "KPMG_MAR"), grid ----------
const PAGE = '#00338D', DEEP = '#0C233C', WHITE = '#FFFFFF', SOFT = '#B9C8EA', FAINT = 'rgba(255,255,255,0.10)', LINE = 'rgba(255,255,255,0.28)';
const COBALT = '#1E49E2', SKY = '#00B8F5', PURPLE = '#7213EA', PINK = '#FD349C';
// one colour per capability; `on` is the text colour that reads on it
const LAYER = [
  { c: COBALT, on: WHITE, txt: '#7FA2FF' }, { c: SKY, on: DEEP, txt: SKY }, { c: PURPLE, on: WHITE, txt: '#C39BFF' }, { c: DEEP, on: WHITE, txt: SKY }, { c: PINK, on: WHITE, txt: '#FF7DC0' },
];
const W = 1920, H = 1080, M = 96, CW = 122, GUT = 24;
const col = i => M + i * (CW + GUT);
const span = n => n * CW + (n - 1) * GUT;
const RX = col(5), RW = span(7);          // right page: columns 5–11

// ---------- content (from TEch Services 1.pptx) ----------
const CH = [
  { n: '01', key: 'Shape', name: 'Customer, Digital & Innovation', promise: 'We turn business needs into strategy, roadmaps and value.',
    offers: [{ l: 'Customer', s: 'Experience, CX, commerce, CRM' }, { l: 'Digital', s: 'Strategy, architecture, operating model' }, { l: 'Innovation', s: 'Innovation management, technology M&A' }],
    wallLabel: 'Service lines',
    wall: [['Customer', ['Experience Design', 'Listening & Insights', 'Customer Experience Transformation', 'Digital Commerce & Growth', 'CRM Strategy & Implementation']],
           ['Digital', ['Digital & Technology Strategy', 'Enterprise Architecture', 'Transformation & Value Realization', 'Operating Model Transformation', 'Digital Regulations', 'Digital Transformation']],
           ['Innovation', ['Innovation Management', 'Value Realization', 'Ecosystem Activation', 'Technology M&A']]] },
  { n: '02', key: 'Data & AI', name: 'Digital Foundation', promise: 'We make data and AI work, at scale and responsibly.',
    offers: [{ l: 'Data strategy & governance' }, { l: 'Data platforms & lakehouse' }, { l: 'AI readiness & responsible AI' }, { l: 'GenAI, AI factory & agentic', hot: true }, { l: 'Cloud foundation & FinOps', s: 'Advise · Implement · Operate', wide: true }],
    partners: 'Informatica · Dataiku', credLabel: 'Trusted by', creds: ['Aramco', 'SNB', 'SNBC', 'BSF', 'SAMA', 'CBUAE', 'ADHA', 'Emsteel', 'ANB'] },
  { n: '03', key: 'Run', name: 'Enterprise Technology', promise: 'We modernise the systems that run the enterprise.',
    offers: [{ l: 'ERP modernisation', s: 'ECC → S/4HANA · EBS → Fusion', hot: true }, { l: 'EPM', s: 'OneStream · Anaplan' }, { l: 'ERP & EPM as-a-service', s: 'Consulting and managed services in one' }, { l: 'Oracle dedicated cloud', s: 'For regulated and sensitive workloads' }],
    partners: 'SAP · Oracle · OneStream · Anaplan · Microsoft', credLabel: 'Trusted by', creds: ['Government ministries', 'STC', 'SAMI'],
    note: 'Public sector · Defence · Health · FS · Energy' },
  { n: '04', key: 'Connect', name: 'Platforms', promise: 'We connect people, services and operations on ServiceNow.',
    offers: [{ l: 'Connected government' }, { l: 'Financial services resilience' }, { l: 'Connected energy operations' }, { l: 'AI at scale', s: 'Powered by KPMG 360', hot: true }, { l: 'Risk & cyber workflows', wide: true }],
    partners: 'ServiceNow', credLabel: 'Trusted by', creds: ['DGE', 'SRA', 'ADC', 'Sipchem'] },
  { n: '05', key: 'Protect', name: 'Digital Trust', promise: "We protect every layer, from today's threats to tomorrow's.",
    offers: [{ l: 'Cyber strategy & GRC' }, { l: 'Identity & cloud security' }, { l: 'OT & IoT security' }, { l: 'Cyber resilience' }, { l: 'AI security & post-quantum cryptography', hot: true, wide: true }],
    partners: 'ServiceNow · Microsoft · SailPoint · Fortinet · Quantum Gate',
    credLabel: 'Backed by KPMG global insight', creds: ['Global OT Security Report', 'Global AI Insights', 'Cyber Considerations', 'CISO Connect'] },
];


// ---------- timeline, in bars of the track ----------
const BAR_OPEN = 0, BAR_STACK = 4, BAR_CH = 8, CH_BARS = 10, BAR_PART = 58, BAR_WALL = 61, BAR_END = 64, BARS = 71;
const T_STACK = BAR_STACK * BARL, T_CH = BAR_CH * BARL, CH_LEN = CH_BARS * BARL, T_PART = BAR_PART * BARL, T_WALL = BAR_WALL * BARL, T_END = BAR_END * BARL;
export const DUR = BARS * BARL;
const PAGES = [
  { id: 'open', t0: 0, t1: T_STACK, draw: drawOpen },
  { id: 'stack', t0: T_STACK, t1: T_CH, draw: drawStack },
  ...CH.map((c, k) => ({ id: 'ch' + k, t0: T_CH + k * CH_LEN, t1: T_CH + (k + 1) * CH_LEN, draw: (g, t) => drawChapter(g, t, k) })),
  { id: 'partners', t0: T_PART, t1: T_WALL, draw: drawPartners },
  { id: 'finale', t0: T_WALL, t1: DUR, draw: drawFinale, enter: 'v' },
];

let A = null;
export function setAssets(a) { A = a; }

// ---------- text ----------
let T = 0, COLLECT = null;
function font(g, size, weight) { g.font = `${weight} ${size}px Inter`; g.letterSpacing = size >= 90 ? `${(-0.02 * size).toFixed(2)}px` : '0px'; }
function wrap(g, text, maxW) {
  const out = []; let line = '';
  for (const w of text.split(' ')) { const t2 = line ? line + ' ' + w : w; if (line && g.measureText(t2).width > maxW) { out.push(line); line = w; } else line = t2; }
  if (line) out.push(line); return out;
}
function record(g, id, text, x0, y0, x1, y1, pass) {
  if (!COLLECT) return;
  const m = g.getTransform(), p0 = m.transformPoint(new DOMPoint(x0, y0)), p1 = m.transformPoint(new DOMPoint(x1, y1));
  COLLECT.push({ id, text, x0: Math.round(Math.min(p0.x, p1.x)), y0: Math.round(Math.min(p0.y, p1.y)), x1: Math.round(Math.max(p0.x, p1.x)), y1: Math.round(Math.max(p0.y, p1.y)), ...(pass ? { pass: true } : {}) });
}
// words rise out of a clip rect and leave upward; tIn, step, tOut in seconds
function words(g, text, x, y, size, weight, color, tIn, step, o = {}) {
  const { tOut = 1e9, maxW = 1e9, lh = size * 1.12, id = null, pass = false } = o;
  font(g, size, weight);
  const lines = wrap(g, text, maxW);
  let i = 0, allIn = true, anyOut = false, wMax = 0;
  lines.forEach((ln, li) => {
    let cx = x; const by = y + li * lh; wMax = Math.max(wMax, g.measureText(ln).width);
    for (const w of ln.split(' ')) {
      const ww = g.measureText(w).width, sw = g.measureText(w + ' ').width;
      const pin = snap(T, tIn + i * step, E8), pout = snap(T, tOut + i * 0.03, E8);
      if (pin < 1) allIn = false; if (pout > 0) anyOut = true;
      if (pin > 0 && pout < 1) {
        g.save(); g.beginPath(); g.rect(cx - 6, by - size * 1.0, ww + 12, size * 1.32); g.clip();
        g.fillStyle = color; g.fillText(w, cx, by + (1 - pin) * size * 1.2 - pout * size * 1.2); g.restore();
      }
      cx += sw; i++;
    }
  });
  const h = lines.length * lh;
  if (id && allIn && !anyOut) record(g, id, text, x, y - size, x + wMax, y + h - lh + size * 0.3, pass);
  return { h };
}
function caption(g, text, x, y, w, tIn, o = {}) {
  const p = snap(T, tIn, E8), q = snap(T, o.tOut ?? 1e9, E8);
  if (p <= 0 || q >= 1) return;
  g.fillStyle = o.rule ?? LINE; g.fillRect(x, y - 30, w * p * (1 - q), o.rw ?? 1);
  words(g, text, x, y, o.size ?? 22, o.weight ?? 600, o.color ?? SOFT, tIn + E16, 0.04, { tOut: o.tOut, id: o.id, pass: o.pass });
}

// ---------- shared ----------
function gridLines(g, grow, cy) {
  if (grow <= 0) return;
  g.fillStyle = 'rgba(255,255,255,0.07)'; const L = grow * H;
  for (let i = 0; i < 12; i++) for (const x of [col(i), col(i) + CW]) g.fillRect(x, cy - L, 1, 2 * L);
  for (let y = 48; y < H; y += 144) g.fillRect(W / 2 - grow * W, y, 2 * grow * W, 1);
}
function wipe(g, x, y, w, h, p, color, dir = 'down') {
  if (p <= 0) return; g.fillStyle = color;
  if (dir === 'down') g.fillRect(x, y, w, h * p); else if (dir === 'up') g.fillRect(x, y + h * (1 - p), w, h * p); else g.fillRect(x, y, w * p, h);
}
function frameLines(g, f, p, color, lw) {
  if (p <= 0) return;
  let L = 2 * (f.w + f.h) * clamp(p); g.fillStyle = color;
  for (const [x, y, dx, dy] of [[f.x, f.y, f.w, 0], [f.x + f.w, f.y, 0, f.h], [f.x + f.w, f.y + f.h, -f.w, 0], [f.x, f.y + f.h, 0, -f.h]]) {
    const len = Math.abs(dx || dy), l = Math.min(L, len); if (l <= 0) break;
    if (dx) g.fillRect(dx > 0 ? x : x - l, y - lw / 2, l, lw); else g.fillRect(x - lw / 2, dy > 0 ? y : y - l, lw, l);
    L -= l;
  }
}
function cornerNote(g) {
  font(g, 19, 500); g.fillStyle = SOFT;
  g.fillText('KPMG Middle East · Technology', M, H - 40);
  record(g, 'notes', 'KPMG Middle East · Technology', M, H - 59, M + 300, H - 36, true);
}

// ---------- OPEN (bars 0–3) ----------
function drawOpen(g, t) {
  T = t;
  const MOD = { x: col(0), y: 150, w: CW, h: CW };
  gridLines(g, lin(t, b(1), b(4)), MOD.y + MOD.h / 2);
  const ys = [470, 610, 750];
  font(g, 120, 800);
  const pre = g.measureText('is now a ').width, tw = g.measureText('technology').width;
  const pm = snap(t, b(6.5), B);
  const tgt = { x: M + pre - 18, y: ys[1] - 104, w: tw + 36, h: 138 };
  wipe(g, lerp(MOD.x, tgt.x, pm), lerp(MOD.y, tgt.y, pm), lerp(MOD.w, tgt.w, pm), lerp(MOD.h, tgt.h, pm), snap(t, b(1), E8), SKY);
  words(g, 'Every client conversation', M, ys[0], 120, 800, WHITE, b(3), b(0.5), { id: 'open-0' });
  words(g, 'is now a', M, ys[1], 120, 800, WHITE, b(5), b(0.5));
  words(g, 'technology', M + pre, ys[1], 120, 800, pm >= 1 ? DEEP : WHITE, b(6), b(0.5));
  if (t >= b(6.5)) record(g, 'open-1', 'is now a technology', M, ys[1] - 120, M + pre + tw, ys[1] + 30);
  words(g, 'conversation.', M, ys[2], 120, 800, WHITE, b(7.5), b(0.5), { id: 'open-2' });
}

// ---------- STACK (bars 4–7) ----------
const LAYERS = CH.slice(0, 4);
function stackGeom(x0, yb, w, h, gap, pad) {
  const bars = LAYERS.map((_, i) => ({ x: x0, y: yb - (i + 1) * h - i * gap, w, h }));
  const top = bars[3].y;
  return { bars, frame: { x: x0 - pad, y: top - pad, w: w + 2 * pad, h: yb - top + 2 * pad } };
}
function drawStack(g, t) {
  const u = t - T_STACK; T = u;
  const push = lerp(1, 1.05, snap(u, b(4.5), B));
  g.save(); g.translate(1398, 600); g.scale(push, push); g.translate(-1398, -600);
  words(g, 'One vertical.', M, 420, 104, 800, WHITE, b(1), b(0.5), { id: 'stack-1' });
  words(g, 'Five capabilities.', M, 540, 104, 800, WHITE, b(1.5), b(0.5), { id: 'stack-2', maxW: span(6) });
  const S = stackGeom(col(6), 880, span(6), 112, 22, 34);
  S.bars.forEach((r, i) => {
    const L = LAYER[i];
    wipe(g, r.x, r.y, r.w, r.h, snap(u, b(2 + i * 0.5), E8), L.c, 'right');
    words(g, `${CH[i].n}  ${CH[i].key}`, r.x + 104, r.y + 50, 32, 800, L.on, b(2.25 + i * 0.5), 0.05, { id: 'stack-l' + i });
    words(g, CH[i].name, r.x + 104, r.y + 88, 24, 500, L.on, b(2.35 + i * 0.5), 0.03, { id: 'stack-n' + i });
  });
  frameLines(g, S.frame, lin(u, b(4), b(4.5)), PINK, 4);
  words(g, '05  Protect', S.frame.x + 128, S.frame.y - 22, 32, 800, WHITE, b(4.5), 0.05, { id: 'stack-p' });
  words(g, 'Digital Trust', S.frame.x + 338, S.frame.y - 22, 24, 500, SOFT, b(4.6), 0.03, { id: 'stack-pn' });
  // the Technology vertical: white, climbing one layer per step
  const vb = { x: col(6) + 28, w: 48, y0: S.frame.y + S.frame.h + 26, y1: S.frame.y - 64 };
  if (u >= b(5)) { const top = lerp(vb.y0 - 48, vb.y1, steps(u, b(5), b(8), 5)); g.fillStyle = WHITE; g.fillRect(vb.x, top, vb.w, vb.y0 - top); }
  caption(g, 'The Technology vertical', col(6) + 96, S.frame.y - 76, 330, b(8.5), { color: WHITE, size: 24, weight: 700, rule: WHITE, id: 'stack-v' });
  g.restore();
}

// ---------- chapters (10 bars = 40 beats) ----------
function miniStack(g, k, x, y) {
  const S = stackGeom(x + 18, y + 170, 380, 26, 8, 14);
  S.bars.forEach((r, i) => { g.fillStyle = i === k ? LAYER[i].c : 'rgba(255,255,255,0.16)'; g.fillRect(r.x, r.y, r.w, r.h); });
  frameLines(g, S.frame, 1, k === 4 ? PINK : 'rgba(255,255,255,0.3)', k === 4 ? 4 : 2);
  g.fillStyle = WHITE; g.fillRect(S.frame.x + 22, S.frame.y - 16, 14, S.frame.h + 32);
}
function offerLayout(c) {
  const n = c.offers.length, top = 262, bottom = 900;
  if (n === 3) { const h = (bottom - top - 2 * GUT) / 3; return c.offers.map((o, i) => ({ x: RX, y: top + i * (h + GUT), w: RW, h })); }
  const rows = Math.ceil(n / 2), h = Math.min(190, (bottom - top - (rows - 1) * GUT) / rows), cw = (RW - GUT) / 2;
  return c.offers.map((o, i) => { const r = Math.floor(i / 2), cc = i % 2; return o.wide ? { x: RX, y: top + r * (h + GUT), w: RW, h } : { x: RX + cc * (cw + GUT), y: top + r * (h + GUT), w: cw, h }; });
}
function drawChapter(g, t, k) {
  const c = CH[k], u = t - (T_CH + k * CH_LEN), L = LAYER[k]; T = u;
  const accent = L.txt;          // a lighter shade of the layer colour, so it reads on KPMG blue
  // left page: giant numeral sized to its column, climbing in steps
  const maxW = RX - M - 48;
  font(g, 480, 800); let mw = g.measureText(c.n).width;
  const size = Math.min(480, Math.floor(480 * maxW / mw)); font(g, size, 800);
  const m = g.measureText(c.n), lb = m.actualBoundingBoxLeft, climb = steps(u, b(-1), b(1), 4);
  g.save(); g.beginPath(); g.rect(M - 20, 100, maxW + 60, 540); g.clip();
  g.fillStyle = WHITE; g.fillText(c.n, M + lb, 610 + (1 - climb) * 520); g.restore();
  record(g, 'num' + k, c.n, M, 250, M + m.width, 610);
  caption(g, c.key, M, 700, maxW, b(0.5), { color: accent, size: 30, weight: 800, rule: accent, rw: 3, id: 'key' + k });
  words(g, `Capability ${k + 1} of 5`, M, 744, 22, 500, SOFT, b(0.75), 0.04, { id: 'of' + k });
  miniStack(g, k, M - 18, 790);

  // phase A: name + promise (beats 0–15.5)
  const nameA = words(g, c.name, RX, 330, 112, 800, WHITE, b(0.5), b(0.5), { tOut: b(14.5), maxW: RW, lh: 118, id: 'name' + k });
  words(g, c.promise, RX, 330 + nameA.h + 40, 46, 500, SOFT, b(1.25), b(0.2), { tOut: b(14.75), maxW: RW - 60, lh: 60, id: 'promise' + k });
  // header for phases B and C
  words(g, c.name, RX, 176, 56, 800, WHITE, b(15), b(0.25), { maxW: RW, id: 'head' + k });
  if (u >= b(14.8)) { g.fillStyle = accent; g.fillRect(RX, 212, RW * snap(u, b(15), E8), 3); }

  // phase B: offerings (land one per beat from beat 16.5, leave at 27)
  const lay = offerLayout(c);
  c.offers.forEach((o, i) => {
    const r = lay[i], tl = b(16.5 + 0.75 * i), tx = b(28.25) + i * 0.04;
    const p = snap(u, tl, E8), q = snap(u, tx, E8);
    if (p <= 0 || q >= 1) return;
    const hgt = r.h * p * (1 - q), y0 = r.y + r.h * q;
    g.fillStyle = o.hot ? L.c : 'rgba(255,255,255,0.10)'; g.fillRect(r.x, y0, r.w, hgt);
    if (!o.hot) { g.fillStyle = accent; g.fillRect(r.x, y0, 6, hgt); }
    g.save(); g.beginPath(); g.rect(r.x, y0, r.w, hgt); g.clip();
    const fg = o.hot ? L.on : WHITE, ls = r.h > 200 ? 52 : 40;
    words(g, o.l, r.x + 30, r.y + 26 + ls, ls, 700, fg, tl + E16, 0.05, { tOut: tx, maxW: r.w - 60, lh: ls * 1.1, id: `of${k}-${i}` });
    if (o.s) words(g, o.s, r.x + 30, r.y + r.h - 26, 23, 500, o.hot ? fg : SOFT, tl + b(0.5), 0.03, { tOut: tx, maxW: r.w - 60, id: `os${k}-${i}` });
    g.restore();
  });
  if (c.partners) caption(g, `Partners   ${c.partners}`, RX, 990, RW, b(14.75), { tOut: b(28), color: WHITE, size: 22, weight: 600, id: 'partners' + k });

  // phase C: credentials (beats 27.5–40)
  if (c.creds) {
    caption(g, c.credLabel, RX, 290, RW, b(28.5), { color: accent, size: 26, weight: 700, rule: accent, rw: 3, id: 'credlabel' + k });
    const long = c.creds.some(s => s.length > 12);
    const cols = long ? 2 : 3, cw = (RW - (cols - 1) * GUT) / cols, size2 = long ? 52 : 72, rh = long ? 132 : 124;
    c.creds.forEach((s, i) => {
      const r = Math.floor(i / cols), cc = i % cols, x = RX + cc * (cw + GUT), y = 420 + r * rh, tl = b(29 + r);
      const p = snap(u, tl, E8);
      if (p > 0) { g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x, y - size2 - 22, cw * p, 1); }
      words(g, s, x, y, size2, 800, WHITE, tl, 0.05, { maxW: cw, lh: size2 * 1.05, id: `cred${k}-${i}` });
    });
    if (c.note) words(g, c.note, RX, 420 + Math.ceil(c.creds.length / cols) * rh + 10, 28, 500, SOFT, b(29), 0.04, { maxW: RW, id: 'note' + k });
  } else {
    caption(g, c.wallLabel, RX, 290, RW, b(28.5), { color: accent, size: 26, weight: 700, rule: accent, rw: 3, id: 'walllabel' + k });
    const cw = (RW - 2 * GUT) / 3; let n = 0;
    c.wall.forEach(([team, lines], ci) => {
      const x = RX + ci * (cw + GUT);
      words(g, team, x, 372, 40, 800, WHITE, b(29 + ci * 0.5), 0.05, { id: `team${ci}` });
      let y = 440;
      lines.forEach(s => { const r = words(g, s, x, y, 26, 600, SOFT, b(30 + n++ * 0.2), 0.02, { maxW: cw - 12, lh: 31, id: `wall${n}`, pass: true }); y += r.h + 20; });
    });
  }
}

// ---------- ALLIANCES (bars 58–59) ----------
function drawPartners(g, t) {
  const u = t - T_PART; T = u;
  words(g, 'Our alliance partners', M, 214, 104, 800, WHITE, b(0.5), b(0.5), { id: 'part-h' });
  caption(g, '23 alliance partners', M, 290, span(12), b(1), { id: 'part-c' });
  const cols = 6, rows = 4, y0 = 330, cw = (span(12) - (cols - 1) * GUT) / cols, chh = (1000 - y0 - (rows - 1) * GUT) / rows;
  A.logos.forEach((o, i) => {
    const r = Math.floor(i / cols), cc = i % cols, x = M + cc * (cw + GUT), y = y0 + r * (chh + GUT);
    const p = snap(u, b(2 + r * 0.5), E8);
    if (p <= 0) return;
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y, cw, chh * p);
    g.fillStyle = LAYER[r % 4].c === DEEP ? SKY : LAYER[r % 4].c; g.fillRect(x, y, cw, 4 * p);
    const s = Math.min((cw - 64) / o.w, (chh - 56) / o.h, 1), w = o.w * s, h = o.h * s;
    g.save(); g.beginPath(); g.rect(x, y, cw, chh * p); g.clip();
    g.drawImage(o.im, x + (cw - w) / 2, y + (chh - h) / 2 + (1 - p) * chh * 0.4, w, h);
    g.restore();
  });
}

// ---------- FINALE (bars 60–65): wall, re-flow, the KPMG mark ----------
const WALL = { x: 360, top: 196, rowH: 132, gap: 22 };
function wallRows() {
  return [...CH].map((c, k) => ({ c, k })).reverse().map(({ c, k }, ri) => {
    const y = WALL.top + ri * (WALL.rowH + WALL.gap), n = c.offers.length, w = (W - M - WALL.x - (n - 1) * 16) / n;
    return { c, k, y, mods: c.offers.map((o, i) => ({ o, x: WALL.x + i * (w + 16), y, w, h: WALL.rowH })) };
  });
}
function kpmgBoxes(x, y, s) { return [4.33, 23.70, 43.07, 62.74].map(bx => ({ x: x + (bx - 0.05) * s, y, w: 17.89 * s, h: 14.37 * s })); }
function drawFinale(g, t) {
  const u = t - T_WALL; T = u;
  const reflow = u - (T_END - T_WALL);
  const pull = lerp(1.45, 1, snap(u, b(2), B));
  const rows = wallRows();
  const fy0 = WALL.top - 30, fy1 = WALL.top + 5 * (WALL.rowH + WALL.gap) - WALL.gap + 30;
  const LOGO = A.photo ? { x: M, y: 150, s: 8 } : { x: M, y: 250, s: 9.6 };
  const boxes = kpmgBoxes(LOGO.x, LOGO.y, LOGO.s);
  const ENDW = A.photo ? span(7) : span(12), EY = A.photo ? [580, 830] : [720, 812];

  words(g, 'Every offering. One team.', M, 130, 72, 800, WHITE, b(0.5), b(0.25), { tOut: T_END - T_WALL - 0.25, id: 'wall-h' });
  g.save(); g.translate(W / 2, 560); g.scale(pull, pull); g.translate(-W / 2, -560);
  rows.forEach((r, ri) => {
    const Lc = LAYER[r.k];
    words(g, `${r.c.n}  ${r.c.key}`, M, r.y + 52, 28, 800, r.k === 3 ? SKY : (r.k === 1 ? SKY : WHITE), b(0.5), 0.04, { tOut: T_END - T_WALL + ri * 0.05, id: 'wl' + ri, pass: true });
    r.mods.forEach((m, i) => {
      const kc = snap(reflow, b(0.5) + (Math.abs(m.x - 300) / 1500 + ri * 0.04) * b(1.5), E8);
      if (kc >= 1) return;
      const h = m.h * (1 - kc);
      g.fillStyle = Lc.c; g.fillRect(m.x, m.y + (m.h - h) / 2, m.w, h);
      if (m.o.hot) { g.fillStyle = WHITE; g.fillRect(m.x, m.y + (m.h - h) / 2, 6, h); }
      g.save(); g.beginPath(); g.rect(m.x, m.y + (m.h - h) / 2, m.w, h); g.clip();
      words(g, m.o.l, m.x + 18, m.y + 44, 24, 700, Lc.on, b(0.5), 0, { maxW: m.w - 36, lh: 27, id: `wm${ri}-${i}`, pass: true });
      g.restore();
    });
  });
  g.restore();

  const bar = { x: 296, w: 40, y: fy0, h: fy1 - fy0 };
  if (reflow < b(2)) {
    g.save(); g.translate(W / 2, 560); g.scale(pull, pull); g.translate(-W / 2, -560);
    g.fillStyle = WHITE; g.fillRect(bar.x, bar.y, bar.w, bar.h); g.restore();
  } else {
    const segH = bar.h / 4, pm = snap(reflow, b(5), B);
    const edge = LOGO.x - 10 + (A.kpmg.vb[2] * LOGO.s + 20) * pm;
    if (pm < 1) boxes.forEach((bx, i) => {
      const p = snap(reflow, b(2.5 + i * 0.5), B);
      const from = { x: bar.x, y: bar.y + i * segH, w: bar.w, h: segH - 6 };
      g.save(); g.beginPath(); g.rect(edge, 0, W, H); g.clip();
      g.fillStyle = WHITE; g.fillRect(lerp(from.x, bx.x, p), lerp(from.y, bx.y, p), lerp(from.w, bx.w, p), lerp(from.h, bx.h, p));
      g.restore();
    });
    if (pm > 0) {
      g.save(); g.beginPath(); g.rect(LOGO.x - 10, LOGO.y - 10, (A.kpmg.vb[2] * LOGO.s + 20) * pm, A.kpmg.vb[3] * LOGO.s + 20); g.clip();
      g.translate(LOGO.x - A.kpmg.vb[0] * LOGO.s, LOGO.y - A.kpmg.vb[1] * LOGO.s); g.scale(LOGO.s, LOGO.s);
      g.fillStyle = WHITE; g.fill(A.kpmg.path); g.restore();
    }
    if (A.photo) {
      words(g, 'One vertical.', M, EY[0], 104, 800, WHITE, b(5.5), b(0.4), { id: 'end-1' });
      words(g, 'Every layer.', M, EY[0] + 112, 104, 800, SKY, b(6), b(0.4), { id: 'end-1b' });
    } else words(g, 'One vertical. Every layer.', M, EY[0], 104, 800, WHITE, b(5.5), b(0.4), { id: 'end-1', maxW: ENDW });
    words(g, 'Bring us into your next client conversation.', M, EY[1], 44, 500, SOFT, b(6.5), 0.05, { id: 'end-2', maxW: ENDW });
    if (A.photo) {
      const P = { x: col(8), y: 150, w: span(4), h: 680 }, pp = snap(reflow, b(5.5), B);
      if (pp > 0) {
        g.save(); g.beginPath(); g.rect(P.x, P.y, P.w, P.h * pp); g.clip();
        const im = A.photo, sc = Math.max(P.w / im.width, P.h / im.height), w = im.width * sc, h = im.height * sc;
        g.drawImage(im, P.x + (P.w - w) / 2, P.y + (P.h - h) * 0.2, w, h);
        g.restore();
        g.fillStyle = SKY; g.fillRect(P.x, P.y + P.h * pp - 6, P.w, 6);
      }
      caption(g, 'Robert Ptaszynski', P.x, P.y + P.h + 56, P.w, b(7), { color: WHITE, size: 30, weight: 800, rule: SKY, rw: 3, id: 'end-3' });
      words(g, 'Partner, Head of Technology', P.x, P.y + P.h + 92, 22, 500, SOFT, b(7.25), 0.04, { id: 'end-4' });
    }
  }
}

// ---------- sound cues (foley) on the same grid ----------
export const EVENTS = (() => {
  const ev = [], e = (t, type, x = {}) => ev.push({ t: +t.toFixed(4), type, ...x });
  e(b(1), 'thump'); [3, 5, 6.5, 7.5].forEach(n => e(b(n), 'snap'));
  const s = T_STACK; e(s - b(0.5), 'swish'); [2, 2.5, 3, 3.5].forEach(n => e(s + b(n), 'snap')); for (let k = 1; k <= 5; k++) e(s + b(5 + 0.6 * k), 'tick');
  CH.forEach((c, k) => {
    const t0 = T_CH + k * CH_LEN;
    e(t0 - b(0.5), 'swish'); e(t0 + b(1), 'thump');
    e(t0 + b(14.5), 'swish'); c.offers.forEach((_, i) => e(t0 + b(16.5 + 0.75 * i), 'snap'));
    e(t0 + b(28), 'swish'); for (let r = 0; r < 3; r++) e(t0 + b(29 + r), 'snap');
  });
  e(T_PART - b(0.5), 'swish'); [2, 2.5, 3, 3.5].forEach(n => e(T_PART + b(n), 'tick'));
  e(T_WALL - b(0.5), 'swish');
  [2.5, 3, 3.5, 4].forEach(n => e(T_END + b(n), 'thump'));
  e(T_END + b(5), 'swish');
  return ev.sort((a, c) => a.t - c.t);
})();
export const MUSIC = { file: 'music/brand-new-beginning.wav', bpm: BPM, bars: BARS };

// ---------- composer ----------
function pageAt(t) { return PAGES.findIndex(p => t >= p.t0 && t < p.t1); }
function drawFrame(g, t) {
  T = t; g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = PAGE; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const i = pageAt(Math.min(t, DUR - 1e-6)), P = PAGES[i], N = PAGES[i + 1];
  const pan = N ? E(seg(t, N.t0 - B, N.t0)) : 0, vert = N && N.enter === 'v';
  const off = k => vert ? [0, k * H] : [k * W, 0];
  if (pan > 0) { g.save(); g.translate(...off(-pan)); P.draw(g, t); g.restore(); g.save(); g.translate(...off(1 - pan)); N.draw(g, t); g.restore(); }
  else { g.save(); P.draw(g, t); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); cornerNote(g);
}
export function renderFilm(g, t) { COLLECT = null; drawFrame(g, t); }
export function collectTexts(g, t) { COLLECT = []; drawFrame(g, t); const out = COLLECT; COLLECT = null; return out; }
