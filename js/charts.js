// js/charts.js — dependency-free SVG charts (line + bar).
// All functions return an SVG string. Designed for mobile-first cards.

let _uid = 0;
const nextId = () => `c${++_uid}`;

const PAL = {
  mint:   '#34d399',
  violet: '#a78bfa',
  amber:  '#fbbf24',
  cyan:   '#38bdf8',
  rose:   '#f87171',
};

/* ============================================================
   trendChart — smooth line with gradient fill + dots
   ------------------------------------------------------------
   points: [{ y: number, label?: string }]   (x is index)
   opts:   { width, height, color, yMin, yMax, formatY, showDots, fill }
   ============================================================ */
export function trendChart(points, opts = {}) {
  const {
    width = 320, height = 150,
    color = PAL.mint,
    yMin = 0, yMax = null,
    formatY = v => String(v),
    showDots = true,
    fill = true,
  } = opts;

  if (!points.length) return emptyChart(width, height);

  const pad = { left: 32, right: 8, top: 10, bottom: 20 };
  const W = width  - pad.left - pad.right;
  const H = height - pad.top  - pad.bottom;

  const ys = points.map(p => p.y);
  const ymax = (yMax !== null ? yMax : Math.max(...ys, 1)) || 1;
  const ymin = yMin;

  const n = points.length;
  const xAt = i => pad.left + (n === 1 ? W / 2 : (i / (n - 1)) * W);
  const yAt = v => pad.top + (1 - (v - ymin) / Math.max(1, ymax - ymin)) * H;

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(p.y).toFixed(1)}`).join(' ');
  const area = `${path} L ${xAt(n - 1).toFixed(1)} ${(pad.top + H).toFixed(1)} L ${xAt(0).toFixed(1)} ${(pad.top + H).toFixed(1)} Z`;

  const ticks = 3;
  const gridEls = Array.from({ length: ticks + 1 }, (_, i) => {
    const v = ymin + (i / ticks) * (ymax - ymin);
    const y = yAt(v);
    return `
      <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" class="ch-grid"/>
      <text x="${pad.left - 6}" y="${(y + 3).toFixed(1)}" class="ch-axis" text-anchor="end">${formatY(Math.round(v * 10) / 10)}</text>
    `;
  }).join('');

  // x labels at first / last
  const xLabels = `
    <text x="${xAt(0).toFixed(1)}"     y="${(height - 4).toFixed(1)}" class="ch-axis" text-anchor="start">#1</text>
    <text x="${xAt(n - 1).toFixed(1)}" y="${(height - 4).toFixed(1)}" class="ch-axis" text-anchor="end">#${n}</text>
  `;

  const dots = showDots ? points.map((p, i) =>
    `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(p.y).toFixed(1)}" r="3" class="ch-dot" style="fill:${color}"/>`
  ).join('') : '';

  const gid = nextId();
  return `
    <svg viewBox="0 0 ${width} ${height}" class="ch" role="img">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${color}" stop-opacity="0.32"/>
          <stop offset="1" stop-color="${color}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${gridEls}
      ${fill ? `<path d="${area}" fill="url(#${gid})"/>` : ''}
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 6px ${color}55);"/>
      ${dots}
      ${xLabels}
    </svg>
  `;
}

/* ============================================================
   barChart — vertical bars
   points: [{ y: number, label?: string }]
   ============================================================ */
export function barChart(points, opts = {}) {
  const {
    width = 320, height = 150,
    color = PAL.violet,
    yMin = 0, yMax = null,
    formatY = v => String(v),
  } = opts;

  if (!points.length) return emptyChart(width, height);

  const pad = { left: 32, right: 8, top: 10, bottom: 20 };
  const W = width  - pad.left - pad.right;
  const H = height - pad.top  - pad.bottom;

  const ys = points.map(p => p.y);
  const ymax = (yMax !== null ? yMax : Math.max(...ys, 1)) || 1;
  const ymin = yMin;

  const n = points.length;
  const slot = W / n;
  const barW = Math.max(4, Math.min(slot - 6, 28));

  const xAt = i => pad.left + slot * i + slot / 2;
  const yAt = v => pad.top + (1 - (v - ymin) / Math.max(1, ymax - ymin)) * H;

  const ticks = 3;
  const gridEls = Array.from({ length: ticks + 1 }, (_, i) => {
    const v = ymin + (i / ticks) * (ymax - ymin);
    const y = yAt(v);
    return `
      <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" class="ch-grid"/>
      <text x="${pad.left - 6}" y="${(y + 3).toFixed(1)}" class="ch-axis" text-anchor="end">${formatY(Math.round(v))}</text>
    `;
  }).join('');

  const gid = nextId();
  const bars = points.map((p, i) => {
    const x = xAt(i) - barW / 2;
    const y = yAt(p.y);
    const h = (pad.top + H) - y;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="4" fill="url(#${gid})"/>`;
  }).join('');

  const xLabels = points.map((p, i) => {
    if (!p.label) return '';
    // show every other label if dense
    if (n > 8 && i % 2) return '';
    return `<text x="${xAt(i).toFixed(1)}" y="${(height - 4).toFixed(1)}" class="ch-axis" text-anchor="middle">${p.label}</text>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" class="ch" role="img">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${color}" stop-opacity="1"/>
          <stop offset="1" stop-color="${color}" stop-opacity="0.45"/>
        </linearGradient>
      </defs>
      ${gridEls}
      ${bars}
      ${xLabels}
    </svg>
  `;
}

/* ============================================================
   Helpers
   ============================================================ */
function emptyChart(width, height) {
  return `
    <svg viewBox="0 0 ${width} ${height}" class="ch" role="img" aria-label="No data yet">
      <rect x="0" y="0" width="${width}" height="${height}" fill="transparent"/>
      <text x="${width/2}" y="${height/2}" class="ch-axis" text-anchor="middle" dy="4">No data yet</text>
    </svg>
  `;
}

export const CHART_COLORS = PAL;
