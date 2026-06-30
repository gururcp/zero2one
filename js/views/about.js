// js/views/about.js
export function renderAbout(root) {
  root.innerHTML = `
    <section class="card">
      <h1>About Pull-up Zero2One</h1>
      <p>A free, mobile-first guide that takes absolute beginners — male or female — from zero pull-ups to their first strict rep, using a pull-up bar and (optionally) gymnastic rings and resistance bands.</p>
      <p class="muted">Phase 1: 0 → 1 strict pull-up. Phases 2 and 3 (multiple reps, advanced ring work) coming later.</p>
    </section>

    <section class="card">
      <h2>Safety disclaimer</h2>
      <p>This app provides general fitness information for educational purposes only. It is not medical advice and is not a substitute for consultation with a qualified healthcare or fitness professional.</p>
      <ul class="muted">
        <li>Consult a doctor before starting if you have any injury, illness, or medical condition — especially shoulder, elbow, wrist, neck, or back issues.</li>
        <li>Always inspect your pull-up bar, rings, and bands before use. Confirm they are securely mounted and rated for your bodyweight.</li>
        <li>Warm up before every session. Stop immediately if you feel sharp pain, dizziness, or numbness.</li>
        <li>You assume all risk of injury. The authors of Pull-up Zero2One are not liable for any injury, loss, or damage resulting from use of this app.</li>
      </ul>
    </section>

    <section class="card">
      <h2>Privacy</h2>
      <p>Pull-up Zero2One stores your profile, plan, and logged workouts <strong>only in your browser</strong> (localStorage). Nothing is uploaded. Clearing your browser data will erase your progress.</p>
      <p class="muted">If you enable <strong>AI form check</strong>, the pose model files are downloaded once from a public CDN (cdn.jsdelivr.net + storage.googleapis.com) and cached locally. Your camera stream is processed entirely inside your browser — no video, image, or pose data is ever sent anywhere.</p>
    </section>

    <section class="card">
      <h2>Credits &amp; sources</h2>
      <p class="muted">Progression methodology draws on widely recognised practices from GMB Fitness (rings &amp; mobility), Pavel Tsatsouline's "Grease the Groove" (high-frequency sub-maximal practice), Convict Conditioning (progressive calisthenics), and StrongFirst (strength programming).</p>
    </section>

    <a class="btn secondary" href="#/home">Back to Today</a>
  `;
}
