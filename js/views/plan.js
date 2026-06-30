// js/views/plan.js — weekly roadmap
import { plan } from '../storage.js';

export function renderPlan(root) {
  const p = plan.get();
  if (!p) {
    root.innerHTML = `
      <section class="card">
        <p class="eyebrow">no plan yet</p>
        <h1>Build your plan</h1>
        <p>Finish onboarding to generate your adaptive plan.</p>
        <a class="btn" href="#/onboarding">Start onboarding</a>
      </section>`;
    return;
  }

  const freqLabel = {
    standard:   'Standard · 3 days/week',
    moderate:   'Moderate · 4 days/week',
    aggressive: 'Grease the Groove · 6–7 days/week',
  }[p.frequencyMode] || p.frequencyMode;

  root.innerHTML = `
    <section class="card hero">
      <p class="eyebrow">your roadmap</p>
      <h1>${p.totalWeeks}-week plan</h1>
      <p>${freqLabel} &middot; currently on <strong>Week ${p.cursor.week}, Session ${p.cursor.session}</strong></p>
    </section>

    <section class="card">
      <p class="eyebrow violet">weeks</p>
      <div class="week-grid">
        ${p.weeks.map(w => {
          const state = w.n < p.cursor.week ? 'done'
                       : w.n === p.cursor.week ? 'current' : '';
          return `
            <a class="week-card ${state}" href="#/session?week=${w.n}&session=1">
              <div class="wk-num">W${w.n}</div>
              <div>
                <div class="wk-focus">${w.focus}</div>
                <div class="wk-meta">${w.sessions.length} session${w.sessions.length > 1 ? 's' : ''}${w.isTestWeek ? ' &middot; <span class="pill xp" style="padding:.05rem .35rem;font-size:.7rem">test week</span>' : ''}</div>
              </div>
              <div class="chev" aria-hidden="true">›</div>
            </a>`;
        }).join('')}
      </div>
    </section>
  `;
}
