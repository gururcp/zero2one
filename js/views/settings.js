// js/views/settings.js — show profile, regenerate plan, reset data
import { storage, profile, plan, logs } from '../storage.js';
import { generatePlan } from '../plan.js';
import { canInstall, isStandalone, promptInstall, onInstallAvailabilityChange } from '../pwa.js';
import { formCheckSupported } from '../formcheck.js';

export function renderSettings(root) {
  const u = profile.get();
  const p = plan.get();

  root.innerHTML = `
    <section class="card">
      <h1>Settings</h1>
      ${u ? `
        <p class="muted">Sex: <strong>${u.sex}</strong> · ${u.bodyweightKg} kg · age ${u.age || '—'}</p>
        <p class="muted">Equipment: ${formatEquip(u.equipment)}</p>
        <p class="muted">Frequency: <strong>${freqLabel(u.frequencyMode)}</strong></p>
        ${p ? `<p class="muted">Plan: ${p.totalWeeks} weeks · on W${p.cursor.week} S${p.cursor.session}</p>` : ''}
      ` : `<p>No profile yet.</p>`}
      <div class="row" style="margin-top:.5rem">
        <a class="btn" href="#/onboarding">Edit profile / re-run setup</a>
      </div>
    </section>

    ${u ? `
    <section class="card">
      <h2>Change training frequency</h2>
      <p class="muted">This regenerates your plan immediately. Your logged sessions stay.</p>
      <div class="option-group">
        ${freqOpt('standard',   u.frequencyMode, 'Standard — 3 days/week')}
        ${freqOpt('moderate',   u.frequencyMode, 'Moderate — 4 days/week')}
        ${freqOpt('aggressive', u.frequencyMode, 'Aggressive — 6–7 days/week (GTG)')}
      </div>
    </section>` : ''}

    <section class="card">
      <h2>Install &amp; offline</h2>
      ${installSection()}
    </section>

    ${u ? `
    <section class="card">
      <h2>AI form check <span class="pill xp" style="margin-left:.4rem">beta</span></h2>
      <p>Use your phone’s camera to count reps and flag partial reps or kipping. The video never leaves this device.</p>
      ${formCheckSupported() ? `
        <label class="toggle-row">
          <input type="checkbox" id="fcToggle" ${u.aiFormCheck ? 'checked' : ''}/>
          <span>Enable AI form check on rep sets</span>
        </label>
        <p class="help">First use downloads a small pose model (≈3 MB) from a CDN, then runs offline.</p>
      ` : `<p class="muted">This browser does not provide camera access.</p>`}
    </section>` : ''}

    ${p ? `
    <section class="card">
      <h2>Reset progress</h2>
      <p class="muted">You are on <strong>W${p.cursor.week} S${p.cursor.session}</strong> of ${p.totalWeeks} weeks.</p>
      <div class="stack">
        <button class="btn ghost"     id="restartWeekBtn">Restart current week (W${p.cursor.week} S1)</button>
        <button class="btn secondary" id="restartProgBtn">Restart whole program (W1 S1)</button>
        <button class="btn danger"    id="clearLogsBtn">Clear all session logs</button>
      </div>
      <p class="help">Restarts only move the cursor — your plan and logged sets stay unless you clear logs.</p>
    </section>` : ''}

    <section class="card">
      <h2>Your data</h2>
      <p>Profile: <strong>${u ? 'saved locally' : 'not set'}</strong>. Nothing is uploaded.</p>
      <div class="row">
        <button class="btn secondary" id="exportBtn">Export as JSON</button>
        <button class="btn danger" id="resetBtn">Reset all data</button>
      </div>
      <p class="help">Reset deletes your profile, plan, and logged sessions from this device. No undo.</p>
    </section>
  `;

  wireInstallButton(root);

  // Reset all
  root.querySelector('#resetBtn').addEventListener('click', () => {
    if (confirm('Erase all Pull-up Zero2One data on this device?')) {
      storage.clearAll();
      location.hash = '#/welcome';
    }
  });

  // Progress-reset controls (program / week / logs)
  root.querySelector('#restartWeekBtn')?.addEventListener('click', () => {
    const cur = plan.get();
    if (!cur) return;
    if (!confirm(`Restart week ${cur.cursor.week} from session 1? Your logged sets stay.`)) return;
    cur.cursor.session = 1;
    plan.set(cur);
    renderSettings(root);
  });
  root.querySelector('#restartProgBtn')?.addEventListener('click', () => {
    const cur = plan.get();
    if (!cur) return;
    if (!confirm('Restart the whole program from Week 1, Session 1? Your logged sets stay (use "Clear all session logs" to wipe them).')) return;
    cur.cursor = { week: 1, session: 1 };
    cur.completed = false;
    plan.set(cur);
    renderSettings(root);
  });
  root.querySelector('#clearLogsBtn')?.addEventListener('click', () => {
    if (!confirm('Delete all logged sets and session history? This cannot be undone. Your plan and profile stay.')) return;
    logs.clear();
    renderSettings(root);
  });

  // Export
  root.querySelector('#exportBtn').addEventListener('click', () => {
    const data = {
      profile: profile.get(),
      plan: plan.get(),
      logs: storage.get('logs', []),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pullup-zero2one-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Frequency change → regenerate
  root.querySelectorAll('input[name="freq"]').forEach(r => {
    r.addEventListener('change', () => {
      if (!u) return;
      // Aggressive mode confirmation
      if (r.value === 'aggressive' &&
          !confirm('Switch to Aggressive (Grease the Groove)?\n\nEvery session must stay sub-maximal (~50% effort, never to failure).')) {
        renderSettings(root); // re-render to reset radios
        return;
      }
      u.frequencyMode = r.value;
      profile.set(u);
      plan.set(generatePlan(u));
      renderSettings(root);
    });
  });

  // AI form check toggle
  const fcToggle = root.querySelector('#fcToggle');
  if (fcToggle) {
    fcToggle.addEventListener('change', () => {
      const cur = profile.get();
      if (!cur) return;
      cur.aiFormCheck = fcToggle.checked;
      profile.set(cur);
    });
  }
}

function freqOpt(value, current, label) {
  const checked = value === current;
  return `
    <label class="option">
      <input type="radio" name="freq" value="${value}" ${checked ? 'checked' : ''}>
      <div class="opt-title">${label}</div>
    </label>`;
}

function freqLabel(m) {
  return {
    standard:   'Standard (3/wk)',
    moderate:   'Moderate (4/wk)',
    aggressive: 'Aggressive (GTG, 6–7/wk)',
  }[m] || m;
}
function formatEquip(e) {
  return ['pull-up bar',
          e?.rings ? 'rings' : null,
          e?.bands ? 'bands' : null].filter(Boolean).join(', ');
}

/* ---------- PWA install section ---------- */
function installSection() {
  if (isStandalone()) {
    return `
      <p class="muted">App is installed and runs offline. ✓</p>
      <p class="help">Your plan, logs, and the full app shell are cached on this device. You can train with no network.</p>`;
  }
  if (canInstall()) {
    return `
      <p>Install Pull-up Zero2One to your home screen for one-tap launch and full offline access.</p>
      <div class="row"><button class="btn" id="installBtn">Install app</button></div>
      <p class="help">Free, no account, no data leaves your phone.</p>`;
  }
  // No native prompt available — show iOS / generic instructions
  return `
    <p class="muted">No install prompt is available on this browser.</p>
    <p class="help"><strong>iPhone / iPad:</strong> tap the Share button, then <em>Add to Home Screen</em>.<br><strong>Desktop Chrome / Edge:</strong> use the install icon in the address bar.</p>`;
}

let _installUnsub = null;
function wireInstallButton(root) {
  // Re-render this view when install availability changes (e.g. beforeinstallprompt fires late)
  if (_installUnsub) { _installUnsub(); _installUnsub = null; }
  _installUnsub = onInstallAvailabilityChange(() => {
    // Only re-render if user is still on settings
    if (location.hash.startsWith('#/settings')) renderSettings(root);
  });

  const btn = root.querySelector('#installBtn');
  if (btn) {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.textContent = 'Opening installer…';
      await promptInstall();
      // re-render will fire via the availability listener
    });
  }
}
