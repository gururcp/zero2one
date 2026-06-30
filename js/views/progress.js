// js/views/progress.js — real charts driven by session logs
import { levelInfo, streakDays, earnedMilestones, totalXp } from '../gamify.js';
import { storage } from '../storage.js';
import { exercises } from '../exercises.js';
import { trendChart, barChart, CHART_COLORS } from '../charts.js';

export function renderProgress(root) {
  const lvl    = levelInfo();
  const streak = streakDays();
  const logs   = storage.get('logs', []).filter(l => l.type === 'session').sort((a, b) => a.at - b.at);
  const badges = earnedMilestones();

  const hangPts = hangSeries(logs);
  const repsPts = repsSeries(logs);
  const rpePts  = rpeSeries(logs);
  const weekPts = weeklySessions(logs);

  root.innerHTML = `
    <section class="card hero">
      <p class="eyebrow violet">your stats</p>
      <h1>Level ${lvl.level} &middot; ${lvl.name}</h1>
      <p class="muted">${lvl.toNext} XP until Level ${lvl.level + 1}</p>
      <div class="xp-bar"><span style="width:${lvl.pct}%"></span></div>
    </section>

    <section class="hero-grid">
      <div class="stat mint"><span class="lab">Sessions</span><span class="val tabular">${logs.length}</span></div>
      <div class="stat amber"><span class="lab">Streak</span><span class="val tabular">${streak}</span></div>
      <div class="stat violet"><span class="lab">Total XP</span><span class="val tabular">${totalXp()}</span></div>
      <div class="stat cyan"><span class="lab">Badges</span><span class="val tabular">${badges.filter(b => b.earned).length}/${badges.length}</span></div>
    </section>

    ${chartCard('Best hang time', `${hangPts.at(-1)?.y || 0} s latest · target 30 s+`, trendChart(hangPts, {
      color: CHART_COLORS.mint, formatY: v => `${v}s`, yMax: Math.max(30, ...hangPts.map(p => p.y || 0)),
    }), 'mint')}

    ${chartCard('Pulling reps per session', repsTotalLine(repsPts), trendChart(repsPts, {
      color: CHART_COLORS.violet, formatY: v => String(Math.round(v)),
    }), 'violet')}

    ${chartCard('Average RPE', rpeLine(rpePts), trendChart(rpePts, {
      color: CHART_COLORS.amber, yMax: 10, formatY: v => String(Math.round(v * 10) / 10),
    }), 'amber')}

    ${chartCard('Sessions per week', `${weekPts.at(-1)?.y || 0} this week`, barChart(weekPts, {
      color: CHART_COLORS.cyan,
    }), 'cyan')}

    <section class="card">
      <p class="eyebrow amber">milestones</p>
      <h2>Badges</h2>
      <div class="badges" style="padding-bottom:1.2rem">
        ${badges.map(b => `
          <div class="badge ${b.earned ? 'earned' : ''}" title="${b.label}">
            <span aria-hidden="true">${b.icon}</span>
            <span class="lbl">${b.label}</span>
          </div>`).join('')}
      </div>
    </section>

    ${recentSessionsCard(logs)}
  `;
}

/* ---------- helpers ---------- */
function chartCard(title, subtitle, svg, accent) {
  return `
    <section class="card">
      <p class="eyebrow ${accent}">${title.toLowerCase()}</p>
      <h2>${title}</h2>
      <p class="muted" style="margin:0 0 .35rem">${subtitle}</p>
      <div class="chart-wrap">${svg}</div>
    </section>
  `;
}

function repsTotalLine(pts) {
  const total = pts.reduce((a, p) => a + p.y, 0);
  return `${total} reps across ${pts.length} session${pts.length === 1 ? '' : 's'}`;
}

function rpeLine(pts) {
  if (!pts.length) return 'No RPE logged yet';
  const avg = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  return `Average effort: ${avg.toFixed(1)} / 10`;
}

function recentSessionsCard(logs) {
  if (!logs.length) {
    return `
      <section class="card">
        <p class="eyebrow">recent sessions</p>
        <div class="placeholder">Your first logged session will show here.</div>
      </section>`;
  }
  const recent = [...logs].slice(-6).reverse();
  return `
    <section class="card">
      <p class="eyebrow">recent sessions</p>
      <h2>Last ${recent.length}</h2>
      <ul class="recent-list">
        ${recent.map(l => {
          const d = new Date(l.at);
          const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          const sets = (l.completedSets || []).filter(s => !s.skipped).length;
          const totalReps = (l.completedSets || []).reduce((a, s) => a + (s.reps || 0), 0);
          return `
            <li>
              <div>
                <div class="recent-title">W${l.week} · S${l.session} <span class="faint">· ${dateStr}</span></div>
                <div class="recent-sub">${sets} sets · ${totalReps ? totalReps + ' reps · ' : ''}${l.bestHangSec ? l.bestHangSec + 's best hang' : ''}</div>
              </div>
              <div class="recent-xp">+${50 + (l.bonus || 0)} XP</div>
            </li>`;
        }).join('')}
      </ul>
    </section>
  `;
}

/* ---------- data series ---------- */
function hangSeries(logs) {
  return logs
    .map((l, i) => ({ y: l.bestHangSec || 0, label: `#${i + 1}` }))
    .filter(p => p.y > 0);
}
function repsSeries(logs) {
  return logs.map((l, i) => {
    const sets = (l.completedSets || []).filter(s => !s.skipped && typeof s.reps === 'number');
    return { y: sets.reduce((a, s) => a + s.reps, 0), label: `#${i + 1}` };
  }).filter(p => p.y > 0);
}
function rpeSeries(logs) {
  return logs.map((l, i) => {
    const rpes = (l.completedSets || []).map(s => s.rpe).filter(r => typeof r === 'number');
    if (!rpes.length) return null;
    const avg = rpes.reduce((a, b) => a + b, 0) / rpes.length;
    return { y: Math.round(avg * 10) / 10, label: `#${i + 1}` };
  }).filter(Boolean);
}

function weeklySessions(logs) {
  if (!logs.length) return [];
  // bucket into ISO weeks (year-week)
  const groups = new Map();
  for (const l of logs) {
    const d = new Date(l.at);
    const key = isoWeekKey(d);
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  const sortedKeys = [...groups.keys()].sort();
  return sortedKeys.map(k => ({ y: groups.get(k), label: shortWeekLabel(k) }));
}

function isoWeekKey(d) {
  // ISO week number per ISO-8601
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil((((t - yearStart) / 86400000) + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
}
function shortWeekLabel(key) {
  return key.slice(2); // e.g. "26-W23"
}
