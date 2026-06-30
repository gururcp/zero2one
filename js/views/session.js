// js/views/session.js — full session runner (M3)
import { plan as planStore, logs as logStore, profile as profileStore } from '../storage.js';
import { exercises } from '../exercises.js';
import { advanceCursor } from '../plan.js';
import { beep, vibrate, fmtTime, requestWakeLock, releaseWakeLock } from '../runner.js';
import { XP_PER_SESSION } from '../gamify.js';
import { evaluateAndApply } from '../adaptive.js';
import { formCheckSupported, openFormCheck } from '../formcheck.js';
import { exerciseSvg } from '../exerciseSvg.js';

/* ============================================================
   Module-level state. Cleaned up on any hash change.
   ============================================================ */
let S          = null;   // session state
let tickHandle = null;
let rootEl     = null;

function cleanup() {
  if (tickHandle) { clearInterval(tickHandle); tickHandle = null; }
  releaseWakeLock();
  document.body.classList.remove('in-session');
  S = null;
}
window.addEventListener('hashchange', cleanup);

/* ============================================================
   Entry point
   ============================================================ */
export function renderSession(root, params) {
  rootEl = root;
  if (tickHandle) clearInterval(tickHandle);

  const weekN    = parseInt(params.week,    10) || 1;
  const sessionN = parseInt(params.session, 10) || 1;
  const p = planStore.get();
  if (!p) return empty('No plan yet. Build one first.', '#/onboarding', 'Start onboarding');

  const w = p.weeks.find(x => x.n === weekN);
  const s = w?.sessions.find(x => x.n === sessionN);
  if (!s) return empty('Session not found.', '#/plan', 'Back to plan');

  S = {
    plan: p,
    weekN, sessionN, week: w, session: s,
    exIdx: 0, setIdx: 0,
    phase: 'preview',                // preview | hold | reps | rest | summary | restday
    timerSec: 0, target: 0,
    repsEntry: 0, rpeEntry: null,
    formFlags: [],
    completedSets: [],               // { exId, set, reps?, holdSec?, rpe?, flags? }
    startedAt: Date.now(),
    bestHangSec: 0,
    didNegative: false,
    firstPullUp: false,
  };

  document.body.classList.add('in-session');
  requestWakeLock();

  if (s.rest) { S.phase = 'restday'; draw(); }
  else        { draw(); }
}

function empty(msg, href, label) {
  rootEl.innerHTML = `
    <section class="card hero"><h1>${msg}</h1><a class="btn" href="${href}">${label}</a></section>`;
}

/* ============================================================
   Main draw — picks the screen for the current phase
   ============================================================ */
function draw() {
  if (!S) return;
  switch (S.phase) {
    case 'restday': drawRestDay(); break;
    case 'preview': drawPreview(); break;
    case 'hold':    drawHold();    break;
    case 'reps':    drawReps();    break;
    case 'rest':    drawRest();    break;
    case 'summary': drawSummary(); break;
  }
}

/* ============================================================
   Shared header (per-exercise progress + close)
   ============================================================ */
function head() {
  const total = S.session.exercises.length;
  const bars = S.session.exercises.map((_, i) => {
    if (i < S.exIdx) return `<span class="done"></span>`;
    if (i === S.exIdx) return `<span class="current"></span>`;
    return `<span></span>`;
  }).join('');
  return `
    <div class="session-head">
      <span class="ses-meta">W${S.weekN} · S${S.sessionN}</span>
      <div class="session-progress" aria-label="Session progress">${bars}</div>
      <a href="#/home" class="icon-btn" aria-label="Close session" title="End session">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </a>
    </div>`;
}

function ringSvg(progress0to1) {
  const C = 553;
  const offset = C * (1 - Math.max(0, Math.min(1, progress0to1)));
  return `
    <svg class="ring" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0"  stop-color="#a78bfa"/>
          <stop offset="1"  stop-color="#34d399"/>
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="88" class="ring-track"/>
      <circle cx="100" cy="100" r="88" class="ring-progress" id="ringProg" style="stroke-dashoffset:${offset}"/>
    </svg>`;
}

function setDots(total, currentIdx, doneIdx) {
  return `<div class="set-dots">${Array.from({length: total}, (_, i) => {
    const cls = i < doneIdx ? 'done' : i === currentIdx ? 'current' : '';
    return `<span class="dot ${cls}"></span>`;
  }).join('')}</div>`;
}

function nextUp() {
  // describe the very next thing after the current rest
  const ex = S.session.exercises[S.exIdx];
  const isLastSetOfEx = (S.setIdx + 1) >= ex.sets;
  const nextEx = isLastSetOfEx ? S.session.exercises[S.exIdx + 1] : ex;
  if (!nextEx) return '';
  const meta = exercises[nextEx.id];
  const label = isLastSetOfEx ? 'Next exercise' : `Next set`;
  return `<div class="next-up"><span class="pill xp">${label}</span> <span><strong>${meta?.name || nextEx.id}</strong></span></div>`;
}

/* ============================================================
   Screens
   ============================================================ */

function drawRestDay() {
  rootEl.innerHTML = `
    ${head()}
    <section class="card hero">
      <p class="eyebrow violet">today &middot; rest</p>
      <h1>Recovery day</h1>
      <p>Recovery <em>is</em> the workout. Walk, mobilise, sleep well.</p>
    </section>
    <div class="runner-actions">
      <button class="btn" id="doneBtn">Mark rest day complete</button>
    </div>
  `;
  rootEl.querySelector('#doneBtn').addEventListener('click', completeSession);
}

function drawPreview() {
  const ex = S.session.exercises[S.exIdx];
  const meta = exercises[ex.id] || {};
  const isHold = !!ex.holdSec;
  const detail = isHold ? `${ex.sets} sets × ${ex.holdSec}s hold`
                        : `${ex.sets} sets × ${ex.reps} reps${ex.tempoSec ? ` · ${ex.tempoSec}s tempo` : ''}`;
  const hasLogged = S.completedSets.some(c => c.exId === ex.id);
  rootEl.innerHTML = `
    ${head()}
    <section class="card">
      <div class="preview-demo">${exerciseSvg(ex.id)}</div>
      <span class="phase-pill violet">Up next</span>
      <h1 style="margin-top:.5rem">${meta.name || ex.id}</h1>
      <p>${meta.summary || ''}</p>
      ${meta.cue ? `<div class="callout ok"><div><strong>Cue.</strong> ${meta.cue}</div></div>` : ''}
      ${ex.note ? `<div class="callout"><div>${ex.note}</div></div>` : ''}
      <p class="muted" style="margin-top:.75rem"><strong>${detail}</strong> · rest ${ex.restSec || 60}s between sets</p>
      ${setDots(ex.sets, S.setIdx, S.setIdx)}
      ${hasLogged ? `<button class="linkbtn" id="resetEx" type="button">↻ Reset this exercise</button>` : ''}
    </section>
    <div class="runner-actions">
      <button class="btn" id="startBtn">${S.setIdx > 0 ? `Continue — set ${S.setIdx + 1}` : 'Start exercise'} →</button>
    </div>
  `;
  rootEl.querySelector('#startBtn').addEventListener('click', startCurrentSet);
  rootEl.querySelector('#resetEx')?.addEventListener('click', restartCurrentExercise);
}

function drawHold() {
  const ex = S.session.exercises[S.exIdx];
  const meta = exercises[ex.id] || {};
  const remaining = Math.max(0, S.target - S.timerSec);
  const progress = S.target > 0 ? S.timerSec / S.target : 0;

  rootEl.innerHTML = `
    ${head()}
    <section class="card">
      <span class="phase-pill">Hold &middot; set ${S.setIdx + 1} of ${ex.sets}</span>
      <h2 style="margin-top:.4rem">${meta.name || ex.id}</h2>
      ${setDots(ex.sets, S.setIdx, S.setIdx)}
      <div class="ring-wrap">
        ${ringSvg(progress)}
        <div class="ring-label">
          <div class="ring-num tabular" id="num">${remaining}</div>
          <div class="ring-cap">seconds left</div>
        </div>
      </div>
      <div class="ring-target center" style="text-align:center">Target ${ex.holdSec}s</div>
    </section>
    <div class="runner-actions row2">
      <button class="btn secondary" id="doneEarly">Done early</button>
      <button class="btn ghost" id="skipSet">Skip set</button>
    </div>
  `;
  rootEl.querySelector('#doneEarly').addEventListener('click', () => finishHold(false));
  rootEl.querySelector('#skipSet').addEventListener('click', () => finishHold(true));

  // start ticking the hold (counts UP)
  startTimer(() => {
    S.timerSec += 1;
    const r = Math.max(0, S.target - S.timerSec);
    rootEl.querySelector('#num').textContent = r;
    const C = 553;
    rootEl.querySelector('#ringProg').style.strokeDashoffset =
      C * (1 - Math.min(1, S.timerSec / S.target));
    if (S.timerSec >= S.target) { beep(880, 160); vibrate(120); finishHold(false); }
  });
}

function finishHold(skipped) {
  stopTimer();
  const ex = S.session.exercises[S.exIdx];
  const sec = Math.min(S.target, S.timerSec);
  S.completedSets.push({ exId: ex.id, set: S.setIdx + 1, holdSec: sec, skipped });
  S.bestHangSec = Math.max(S.bestHangSec, sec);
  goToRestOrAdvance();
}

function drawReps() {
  const ex = S.session.exercises[S.exIdx];
  const meta = exercises[ex.id] || {};
  const user = profileStore.get() || {};
  const fcOn = !!user.aiFormCheck && formCheckSupported();
  const isPullExercise = /test|negative|jumpneg|assist|isotop|active|deadhang/.test(ex.id);
  const showFc = fcOn && isPullExercise;
  const flagPills = S.formFlags.length
    ? S.formFlags.map(f => `<span class="pill warn" style="margin-right:.3rem">${f === 'partial' ? 'Partial reps' : f === 'kipping' ? 'Kipping' : f}</span>`).join('')
    : '';

  rootEl.innerHTML = `
    ${head()}
    <section class="card">
      <span class="phase-pill">Reps &middot; set ${S.setIdx + 1} of ${ex.sets}</span>
      <h2 style="margin-top:.4rem">${meta.name || ex.id}</h2>
      ${setDots(ex.sets, S.setIdx, S.setIdx)}
      <p class="center" style="text-align:center;font-size:1.1rem;margin-top:.5rem">
        Target <strong>${ex.reps} reps</strong>${ex.tempoSec ? ` · ${ex.tempoSec}s tempo` : ''}
      </p>
      ${meta.cue ? `<div class="callout ok"><div><strong>Cue.</strong> ${meta.cue}</div></div>` : ''}
      ${ex.note ? `<div class="callout"><div>${ex.note}</div></div>` : ''}

      ${showFc ? `
      <div class="fc-launch">
        <button class="btn secondary" id="fcOpen">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="vertical-align:-3px;margin-right:.35rem"><path d="M4 7h3l2-2h6l2 2h3v12H4z" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="12" cy="13" r="3.5" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>
          AI form check
        </button>
        <span class="fc-launch-note">Counts reps with your camera. Stays on this device.</span>
      </div>` : ''}

      <label class="label" style="margin-top:1rem">Reps you actually did</label>
      <div class="stepper">
        <button id="repMinus" aria-label="Decrease">−</button>
        <div class="num tabular" id="repNum">${S.repsEntry}</div>
        <button id="repPlus" aria-label="Increase">+</button>
      </div>
      ${flagPills ? `<div style="margin-top:.45rem">${flagPills}</div>` : ''}

      <label class="label" style="margin-top:.5rem">How hard was it? (RPE 1–10)</label>
      <div class="rpe-row" id="rpeRow">
        ${Array.from({length: 10}, (_, i) => {
          const v = i + 1;
          const zone = v <= 3 ? 'low' : v <= 7 ? 'mid' : 'high';
          const sel  = S.rpeEntry === v ? 'selected' : '';
          return `<button class="rpe-chip ${sel}" data-zone="${zone}" data-v="${v}">${v}</button>`;
        }).join('')}
      </div>
      <div class="help">RPE = perceived effort. 1 = trivial, 10 = absolute max.</div>
    </section>
    <div class="runner-actions row2">
      <button class="btn ghost" id="skipSet">Skip set</button>
      <button class="btn" id="logSet">Log set →</button>
    </div>
  `;
  rootEl.querySelector('#repMinus').addEventListener('click', () => {
    S.repsEntry = Math.max(0, S.repsEntry - 1);
    rootEl.querySelector('#repNum').textContent = S.repsEntry;
  });
  rootEl.querySelector('#repPlus').addEventListener('click', () => {
    S.repsEntry = S.repsEntry + 1;
    rootEl.querySelector('#repNum').textContent = S.repsEntry;
  });
  rootEl.querySelectorAll('.rpe-chip').forEach(c => {
    c.addEventListener('click', () => {
      S.rpeEntry = parseInt(c.dataset.v, 10);
      rootEl.querySelectorAll('.rpe-chip').forEach(x => x.classList.remove('selected'));
      c.classList.add('selected');
    });
  });
  rootEl.querySelector('#skipSet').addEventListener('click', () => finishReps(true));
  rootEl.querySelector('#logSet').addEventListener('click', () => finishReps(false));

  const fcBtn = rootEl.querySelector('#fcOpen');
  if (fcBtn) {
    fcBtn.addEventListener('click', async () => {
      // Pause timers belonging to other phases (none here, but defensive)
      stopTimer();
      const result = await openFormCheck({ exerciseName: meta.name || ex.id, targetReps: ex.reps });
      if (!result || result.cancelled) return;
      S.repsEntry = result.reps || 0;
      S.formFlags = result.flags || [];
      // Re-render so the new count + flags show up
      draw();
    });
  }
}

function finishReps(skipped) {
  const ex = S.session.exercises[S.exIdx];
  const entry = {
    exId: ex.id, set: S.setIdx + 1,
    reps: skipped ? 0 : S.repsEntry,
    rpe: skipped ? null : S.rpeEntry,
    flags: skipped ? [] : (S.formFlags || []),
    skipped,
  };
  S.completedSets.push(entry);

  // flag milestone-relevant achievements
  if (!skipped) {
    if ((ex.id === 'negative' || ex.id === 'jumpneg') && entry.reps >= 1) S.didNegative = true;
    if (ex.id === 'test' && entry.reps >= 1) S.firstPullUp = true;
  }

  // reset entry for next set
  S.repsEntry = (S.session.exercises[S.exIdx]?.reps) || 0;
  S.rpeEntry  = null;
  S.formFlags = [];
  goToRestOrAdvance();
}

function drawRest() {
  rootEl.innerHTML = `
    ${head()}
    <section class="card">
      <span class="phase-pill rest">Rest</span>
      <div class="ring-wrap">
        ${ringSvg(S.target > 0 ? (S.target - S.timerSec) / S.target : 0)}
        <div class="ring-label">
          <div class="ring-num tabular" id="num">${fmtTime(S.target - S.timerSec)}</div>
          <div class="ring-cap">until next set</div>
        </div>
      </div>
      ${nextUp()}
    </section>
    <div class="runner-actions row3">
      <button class="btn ghost"     id="undoSet">↶ Undo set</button>
      <button class="btn secondary" id="add15">+15s</button>
      <button class="btn"           id="skipRest">Skip rest →</button>
    </div>
  `;
  rootEl.querySelector('#skipRest').addEventListener('click', endRest);
  rootEl.querySelector('#add15').addEventListener('click', () => { S.target += 15; });
  rootEl.querySelector('#undoSet').addEventListener('click', undoLastSet);

  startTimer(() => {
    S.timerSec += 1;
    const remaining = Math.max(0, S.target - S.timerSec);
    const el = rootEl.querySelector('#num');
    if (el) el.textContent = fmtTime(remaining);
    const C = 553;
    const ring = rootEl.querySelector('#ringProg');
    if (ring) ring.style.strokeDashoffset = C * (1 - remaining / S.target);
    if (S.timerSec >= S.target) { beep(660, 160); vibrate(80); endRest(); }
  });
}

/* ---------- in-session reset helpers ---------- */
function undoLastSet() {
  stopTimer();
  // pop the most recent set entry and rewind to its preview/active state
  if (S.completedSets.length === 0) { S.phase = 'preview'; draw(); return; }
  S.completedSets.pop();
  S.phase = 'preview';
  draw();
}

function restartCurrentExercise() {
  const ex = S.session.exercises[S.exIdx];
  if (!ex) return;
  if (!confirm(`Reset “${exercises[ex.id]?.name || ex.id}”? Logged sets for this exercise in the current session will be discarded.`)) return;
  stopTimer();
  S.completedSets = S.completedSets.filter(c => c.exId !== ex.id);
  S.setIdx = 0;
  S.timerSec = 0;
  S.phase = 'preview';
  draw();
}

function endRest() {
  stopTimer();
  // advance set / exercise
  S.setIdx += 1;
  const ex = S.session.exercises[S.exIdx];
  if (S.setIdx >= ex.sets) {
    S.exIdx += 1;
    S.setIdx = 0;
  }
  if (S.exIdx >= S.session.exercises.length) {
    S.phase = 'summary';
    draw();
  } else {
    S.phase = 'preview';
    draw();
  }
}

/* ---------- transitions ---------- */
function startCurrentSet() {
  const ex = S.session.exercises[S.exIdx];
  if (!ex) { S.phase = 'summary'; draw(); return; }
  S.timerSec = 0;
  if (ex.holdSec) {
    S.target = ex.holdSec;
    S.phase = 'hold';
  } else {
    S.repsEntry = ex.reps || 0;
    S.rpeEntry  = null;
    S.phase = 'reps';
  }
  draw();
}

function goToRestOrAdvance() {
  const ex = S.session.exercises[S.exIdx];
  const isLastSetOfEx     = (S.setIdx + 1) >= ex.sets;
  const isLastExerciseAll = (S.exIdx + 1) >= S.session.exercises.length;

  if (isLastSetOfEx && isLastExerciseAll) {
    S.phase = 'summary';
    draw();
    return;
  }
  // enter rest
  S.timerSec = 0;
  S.target = ex.restSec || 60;
  S.phase = 'rest';
  draw();
}

/* ---------- summary + complete ---------- */
function drawSummary() {
  const totalSets   = S.session.exercises.reduce((a, e) => a + e.sets, 0);
  const doneSets    = S.completedSets.filter(c => !c.skipped).length;
  const completion  = Math.round((doneSets / Math.max(1, totalSets)) * 100);
  const elapsedMin  = Math.max(1, Math.round((Date.now() - S.startedAt) / 60000));
  const bonusFull   = (doneSets === totalSets) ? 10 : 0;
  const bonusPull   = S.firstPullUp ? 50 : 0;
  const xp = XP_PER_SESSION + bonusFull + bonusPull;

  rootEl.innerHTML = `
    ${head()}
    <section class="card hero celebrate">
      <p class="eyebrow violet">session complete</p>
      <div class="big">+${xp} XP</div>
      <p>${doneSets} / ${totalSets} sets &middot; ${elapsedMin} min &middot; ${completion}% completed</p>
      ${S.firstPullUp ? `<p><span class="pill flame">🏆 First pull-up logged!</span></p>` : ''}
      ${S.didNegative ? `<p><span class="pill ok">Slow negative achieved</span></p>` : ''}
      ${S.bestHangSec >= 20 ? `<p><span class="pill ok">Best hang ${S.bestHangSec}s</span></p>` : ''}
    </section>
    <section class="card">
      <p class="eyebrow">recap</p>
      <h2>${S.week.focus}</h2>
      <ul style="padding-left:1.1rem;margin:.25rem 0">
        ${S.session.exercises.map(e => {
          const sets = S.completedSets.filter(c => c.exId === e.id);
          const done = sets.filter(c => !c.skipped).length;
          return `<li><strong>${exercises[e.id]?.name || e.id}</strong> &mdash; ${done} / ${e.sets} sets</li>`;
        }).join('')}
      </ul>
    </section>
    <div class="runner-actions">
      <button class="btn" id="finishBtn">Finish &amp; continue →</button>
    </div>
  `;
  rootEl.querySelector('#finishBtn').addEventListener('click', completeSession);
}

function completeSession() {
  // build log entry
  const entry = {
    type: 'session',
    week: S.weekN, session: S.sessionN,
    completedSets: S.completedSets,
    bestHangSec: S.bestHangSec,
    canNegative: S.didNegative,
    firstPullUp: S.firstPullUp,
    durationSec: Math.round((Date.now() - S.startedAt) / 1000),
    bonus: (S.firstPullUp ? 50 : 0)
         + (S.completedSets.filter(c => !c.skipped).length === S.session.exercises.reduce((a,e)=>a+e.sets,0) ? 10 : 0),
  };
  logStore.add(entry);

  // advance cursor
  const p = planStore.get();
  const updated = advanceCursor(p);
  planStore.set(updated);

  // adaptive engine — may extra-advance, repeat the week, or queue a deload
  try { evaluateAndApply(); } catch (e) { /* never block completion */ }

  // teardown and go home
  cleanup();
  location.hash = '#/home';
}

/* ============================================================
   Timer helpers
   ============================================================ */
function startTimer(onTick) {
  stopTimer();
  tickHandle = setInterval(() => {
    try { onTick(); } catch (e) { stopTimer(); }
  }, 1000);
}
function stopTimer() {
  if (tickHandle) clearInterval(tickHandle);
  tickHandle = null;
}
