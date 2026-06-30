// js/views/home.js — gamified Today screen
import { plan, profile } from '../storage.js';
import { exercises } from '../exercises.js';
import { levelInfo, streakDays, currentRung, RUNGS } from '../gamify.js';
import { currentAdjustment, dismissAdjustment } from '../adaptive.js';

export function renderHome(root) {
  const p = plan.get();
  const u = profile.get();
  if (!p) {
    root.innerHTML = `
      <section class="card hero">
        <p class="eyebrow">welcome back</p>
        <h1>Ready to start your journey?</h1>
        <p>Build your personalised 0&rarr;1 plan in about a minute.</p>
        <a class="btn" href="#/onboarding">Build my plan</a>
      </section>`;
    return;
  }

  const { week, session } = p.cursor;
  const w = p.weeks.find(x => x.n === week);
  const s = w?.sessions.find(x => x.n === session);
  const rung = currentRung(p);
  const lvl  = levelInfo();
  const streak = streakDays();
  const adj = currentAdjustment();

  root.innerHTML = `
    ${heroCard(p, lvl, streak, rung)}
    ${adj ? adjustmentCard(adj) : ''}
    ${missionCard(s, w, week, session)}
    ${statsRow(p, lvl, streak)}
    ${ladderCard(rung)}
    <div class="row">
      <a class="btn secondary" href="#/plan">View full plan</a>
      <a class="btn ghost" href="#/library">Exercise library</a>
    </div>
  `;

  const dismissBtn = root.querySelector('#dismissAdj');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      dismissAdjustment();
      const node = root.querySelector('.adjust-card');
      if (node) node.remove();
    });
  }
}

/* ---------- adaptive adjustment banner ---------- */
function adjustmentCard(a) {
  const tone = a.kind === 'aggressive_warn' ? 'amber'
             : a.kind === 'repeat_week'     ? 'amber'
             : a.kind === 'deload'          ? 'cyan'
             :                                'violet';   // extra_advance
  const icon = a.kind === 'extra_advance' ? '⚡'
             : a.kind === 'repeat_week'   ? '↻'
             : a.kind === 'deload'        ? '⏬'
             :                              '⚠';
  return `
    <section class="card adjust-card adjust-${tone}">
      <div class="adjust-head">
        <span class="adjust-icon">${icon}</span>
        <p class="eyebrow ${tone}">plan adjusted</p>
        <button class="adjust-x" id="dismissAdj" aria-label="Dismiss" title="Dismiss">×</button>
      </div>
      <h3>${a.title}</h3>
      <p>${a.body}</p>
      ${a.cta ? `<a class="btn secondary" href="${a.cta.href}">${a.cta.label}</a>` : ''}
    </section>
  `;
}

/* ---------- hero ---------- */
function heroCard(p, lvl, streak, rung) {
  return `
    <section class="card hero">
      <p class="eyebrow">tier i &middot; zero to one</p>
      <h1>Rung ${rung} of 10</h1>
      <p>${RUNGS[rung-1].title} &middot; <span class="faint">${RUNGS[rung-1].sub}</span></p>

      <div class="level-line">
        <span><strong>Lvl ${lvl.level}</strong> &middot; ${lvl.name}</span>
        <span class="tabular">${lvl.into} / 200 XP</span>
      </div>
      <div class="xp-bar"><span style="width:${lvl.pct}%"></span></div>
    </section>
  `;
}

/* ---------- today's mission ---------- */
function missionCard(s, w, week, session) {
  if (!s) {
    return `
      <section class="card">
        <p class="eyebrow violet">plan complete</p>
        <h2>You crushed it 🎉</h2>
        <p>Re-run setup to plan your next phase.</p>
        <a class="btn" href="#/settings">Settings</a>
      </section>`;
  }
  if (s.rest) {
    return `
      <section class="card mission">
        <p class="eyebrow amber">today &middot; rest</p>
        <h2>Recovery day</h2>
        <p>Walk, stretch, sleep well. Recovery <em>is</em> the workout.</p>
        <a class="btn secondary" href="#/session?week=${week}&session=${session}">Mark complete</a>
      </section>`;
  }
  const chips = s.exercises.slice(0, 4).map(e => {
    const meta = exercises[e.id]; const n = meta?.name || e.id;
    const detail = e.holdSec ? `${e.sets}×${e.holdSec}s` : `${e.sets}×${e.reps}`;
    return `<span class="chip">${n} · <span class="muted">${detail}</span></span>`;
  }).join(' ');
  const extra = s.exercises.length > 4 ? ` <span class="chip muted">+${s.exercises.length - 4} more</span>` : '';

  return `
    <section class="card mission">
      <p class="eyebrow">mission &middot; today</p>
      <h2>${w.focus}</h2>
      <div class="row" style="gap:.35rem;margin:.5rem 0 .9rem">${chips}${extra}</div>
      <a class="btn" href="#/session?week=${week}&session=${session}">Start session →</a>
    </section>
  `;
}

/* ---------- stats grid ---------- */
function statsRow(p, lvl, streak) {
  return `
    <section class="hero-grid">
      <div class="stat mint">
        <span class="lab">Week</span>
        <span class="val tabular">${p.cursor.week}/${p.totalWeeks}</span>
      </div>
      <div class="stat amber">
        <span class="lab">Streak</span>
        <span class="val tabular">${streak}<span class="faint" style="font-size:.7em"> day${streak===1?'':'s'}</span></span>
      </div>
      <div class="stat violet">
        <span class="lab">Total XP</span>
        <span class="val tabular">${lvl.xp}</span>
      </div>
      <div class="stat cyan">
        <span class="lab">Level</span>
        <span class="val tabular">${lvl.level}</span>
      </div>
    </section>
  `;
}

/* ---------- the 10-rung ladder ---------- */
function ladderCard(rung) {
  const rows = RUNGS.map(r => {
    const state = r.n < rung ? 'done' : r.n === rung ? 'current' : '';
    const tick  = r.n < rung ? '✓' : r.n === rung ? '●' : '';
    return `
      <div class="rung ${state}">
        <div class="node">${r.n}</div>
        <div>
          <div class="title">${r.title}</div>
          <div class="sub">${r.sub}</div>
        </div>
        <div class="tick">${tick}</div>
      </div>`;
  }).join('');
  return `
    <section class="card">
      <p class="eyebrow">progression ladder</p>
      <h2>Your path to the first rep</h2>
      <div class="ladder">${rows}</div>
    </section>
  `;
}
