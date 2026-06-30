// js/views/welcome.js
export function renderWelcome(root) {
  root.innerHTML = `
    <section class="card hero">
      <p class="eyebrow">tier i &middot; zero to one</p>
      <h1>Your first strict pull-up,<br/>step by step.</h1>
      <p>A free, mobile-first quest that takes you from a dead hang to your first clean rep &mdash; in about 8 weeks.</p>
      <a class="btn" href="#/onboarding">Begin the quest →</a>
    </section>

    <section class="card">
      <p class="eyebrow violet">what's inside</p>
      <div class="stack" style="margin-top:.4rem">
        <div class="callout ok"><div><strong>10-rung ladder.</strong> A clear path from dead hang to first rep.</div></div>
        <div class="callout"><div><strong>Adaptive plan.</strong> Auto-scales to your bodyweight, baseline and frequency.</div></div>
        <div class="callout"><div><strong>Bar, rings or bands.</strong> Use whatever you have.</div></div>
        <div class="callout"><div><strong>XP, streaks, badges.</strong> Stay hooked without the noise.</div></div>
      </div>
    </section>

    <section class="card">
      <p class="eyebrow amber">quick safety note</p>
      <p>If you have shoulder, elbow, wrist or back issues, consult a qualified pro first. Full disclaimer on the <a href="#/about">About</a> page.</p>
    </section>

    <a class="btn" href="#/onboarding">Get started</a>
  `;
}
