// js/pwa.js — service-worker registration, install prompt capture, update toast

let deferredPrompt = null;
const installListeners = new Set();

/* ============================================================
   Public API
   ============================================================ */

export function initPwa() {
  // Capture install prompt (Chromium-style)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    notifyInstallListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notifyInstallListeners();
  });

  if ('serviceWorker' in navigator) {
    // Register after load so it never competes with first paint
    window.addEventListener('load', registerServiceWorker);
  }
}

export function canInstall() {
  return !!deferredPrompt && !isStandalone();
}

export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true;
}

export async function promptInstall() {
  if (!deferredPrompt) return { outcome: 'unavailable' };
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  notifyInstallListeners();
  return choice; // { outcome: 'accepted'|'dismissed' }
}

export function onInstallAvailabilityChange(cb) {
  installListeners.add(cb);
  return () => installListeners.delete(cb);
}

/* ============================================================
   Internals
   ============================================================ */

function notifyInstallListeners() {
  installListeners.forEach(cb => { try { cb(); } catch {} });
}

async function registerServiceWorker() {
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });

    // If a new worker is found, watch its lifecycle and offer reload when ready
    reg.addEventListener('updatefound', () => {
      const sw = reg.installing;
      if (!sw) return;
      sw.addEventListener('statechange', () => {
        if (sw.state === 'installed' && navigator.serviceWorker.controller) {
          showUpdateToast(reg);
        }
      });
    });

    // If a new worker took over while we were running, reload once to pick up new assets
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      location.reload();
    });

    // Check for updates every 60 minutes while app is open
    setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
  } catch {
    // SW not supported / blocked — app still works fine
  }
}

function showUpdateToast(reg) {
  // Don't stack toasts
  if (document.getElementById('updateToast')) return;
  const t = document.createElement('div');
  t.id = 'updateToast';
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.innerHTML = `
    <span class="toast-text">A new version is ready.</span>
    <button class="toast-btn" id="toastReload">Reload</button>
    <button class="toast-x" id="toastDismiss" aria-label="Dismiss">×</button>
  `;
  document.body.appendChild(t);
  // Trigger CSS transition
  requestAnimationFrame(() => t.classList.add('show'));

  t.querySelector('#toastReload').addEventListener('click', () => {
    const waiting = reg.waiting;
    if (waiting) waiting.postMessage('SKIP_WAITING');
    else location.reload();
  });
  t.querySelector('#toastDismiss').addEventListener('click', () => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 250);
  });
}
