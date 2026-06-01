import { Router } from "express";

const router = Router();

const html = /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Rewards & Tasks — UI Preview</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --white:      #ffffff;
    --grey-light: rgba(255,255,255,0.45);
    --grey-mid:   rgba(255,255,255,0.12);
    --grey-dim:   rgba(255,255,255,0.06);
    --border:     rgba(255,255,255,0.11);
    --red:        #ff5f5f;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: #000;
    color: #fff;
    min-height: 100dvh;
    overflow-x: hidden;
  }

  /* ── Animated gradient background ─────────────────────────── */
  .bg {
    position: fixed; inset: 0; z-index: 0;
    background: #000;
    overflow: hidden;
  }
  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    pointer-events: none;
    animation: drift 12s ease-in-out infinite alternate;
  }
  .orb-1 { width: 480px; height: 480px; top: -140px; left: -100px;
            background: radial-gradient(circle, rgba(255,255,255,.14), transparent 70%); animation-delay: 0s; }
  .orb-2 { width: 420px; height: 420px; bottom: -120px; right: -80px;
            background: radial-gradient(circle, rgba(255,255,255,.09), transparent 70%); animation-delay: -5s; }
  .orb-3 { width: 260px; height: 260px; top: 50%; left: 55%;
            background: radial-gradient(circle, rgba(255,255,255,.06), transparent 70%); animation-delay: -9s; }
  @keyframes drift {
    from { transform: translate(0, 0) scale(1); }
    to   { transform: translate(30px, 40px) scale(1.08); }
  }

  /* ── Tab switcher (Login / Tasks) ──────────────────────────── */
  .tab-bar {
    position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
    z-index: 100;
    display: flex; gap: 6px;
    background: rgba(255,255,255,.06);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 5px;
    backdrop-filter: blur(20px);
  }
  .tab {
    cursor: pointer;
    padding: 7px 22px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: .3px;
    color: rgba(255,255,255,.4);
    transition: all .25s;
    border: none; background: transparent;
  }
  .tab.active {
    background: rgba(255,255,255,.12);
    color: #fff;
    border: 1px solid var(--border);
  }

  /* ── Screen wrapper ────────────────────────────────────────── */
  .screen { display: none; position: relative; z-index: 1; }
  .screen.active { display: flex; }

  /* ══════════════════════════════════════════════════════════════
     LOGIN SCREEN
  ══════════════════════════════════════════════════════════════ */
  #login {
    min-height: 100dvh;
    align-items: center;
    justify-content: center;
    padding: 80px 20px 40px;
  }

  .card {
    width: 100%; max-width: 420px;
    background: rgba(255,255,255,.05);
    border: 1px solid var(--border);
    border-radius: 28px;
    padding: 36px 32px;
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    box-shadow: 0 8px 60px rgba(0,0,0,.6);
  }

  .card-icon {
    width: 48px; height: 48px;
    background: rgba(255,255,255,.08);
    border: 1px solid rgba(255,255,255,.15);
    border-radius: 14px;
    display: grid; place-items: center;
    margin-bottom: 20px;
    font-size: 22px;
  }

  .card h1 {
    font-size: 28px; font-weight: 700; letter-spacing: -.5px;
    margin-bottom: 6px;
  }
  .card .subtitle {
    font-size: 14px; color: rgba(255,255,255,.42);
    margin-bottom: 32px;
  }

  .field { margin-bottom: 16px; }
  .field label {
    display: block; font-size: 12px; color: rgba(255,255,255,.5);
    margin-bottom: 7px; letter-spacing: .3px;
  }
  .input-wrap {
    position: relative; display: flex; align-items: center;
  }
  .input-wrap .icon {
    position: absolute; left: 14px;
    font-size: 16px; color: rgba(255,255,255,.3);
    pointer-events: none;
  }
  .input-wrap input {
    width: 100%; padding: 13px 14px 13px 42px;
    background: rgba(255,255,255,.05);
    border: 1px solid rgba(255,255,255,.13);
    border-radius: 14px;
    color: #fff; font-size: 14.5px;
    outline: none; transition: border-color .2s;
    -webkit-appearance: none;
  }
  .input-wrap input::placeholder { color: rgba(255,255,255,.25); }
  .input-wrap input:focus { border-color: rgba(255,255,255,.55); }
  .input-wrap .eye {
    position: absolute; right: 14px;
    background: none; border: none; cursor: pointer;
    color: rgba(255,255,255,.3); font-size: 16px; padding: 4px;
  }

  /* Referral field — hidden in login mode */
  .referral-field { display: none; }
  .show-referral .referral-field { display: block; }

  /* Error banner */
  .error-banner {
    display: none;
    margin-bottom: 16px;
    padding: 11px 14px;
    background: rgba(255,95,95,.12);
    border: 1px solid rgba(255,95,95,.25);
    border-radius: 12px;
    font-size: 13px; color: #ff8080;
    align-items: center; gap: 8px;
  }
  .error-banner.visible { display: flex; }

  .btn-primary {
    width: 100%; padding: 15px;
    margin-top: 6px;
    background: #fff; color: #000;
    border: none; border-radius: 14px;
    font-size: 15.5px; font-weight: 700;
    letter-spacing: .4px; cursor: pointer;
    transition: opacity .15s, transform .12s;
  }
  .btn-primary:hover   { opacity: .9; }
  .btn-primary:active  { transform: scale(.98); }
  .btn-primary.loading { opacity: .5; cursor: default; }

  .toggle-row {
    margin-top: 22px;
    text-align: center;
    font-size: 13.5px; color: rgba(255,255,255,.38);
  }
  .toggle-row button {
    background: none; border: none; cursor: pointer;
    color: #fff; font-size: 13.5px; font-weight: 700;
    margin-left: 4px; padding: 0;
  }

  /* ══════════════════════════════════════════════════════════════
     TASK SCREEN
  ══════════════════════════════════════════════════════════════ */
  #tasks {
    min-height: 100dvh;
    flex-direction: column;
    padding: 0;
  }

  .top-bar {
    padding: 56px 24px 0;
    display: flex; align-items: flex-start; justify-content: space-between;
  }
  .top-bar-left h2 {
    font-size: 26px; font-weight: 700; letter-spacing: -.5px;
  }

  .points-chip {
    margin-top: 8px;
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 12px;
    background: rgba(255,255,255,.07);
    border: 1px solid rgba(255,255,255,.11);
    border-radius: 10px;
    font-size: 12.5px; font-weight: 600;
    backdrop-filter: blur(10px);
  }

  .flagged-chip {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px;
    background: rgba(255,90,90,.13);
    border: 1px solid rgba(255,90,90,.28);
    border-radius: 8px;
    font-size: 11px; font-weight: 600; color: #ff7070;
    margin-left: 8px;
  }

  .icon-btn {
    background: none; border: none; cursor: pointer;
    color: rgba(255,255,255,.4); font-size: 20px;
    padding: 6px; border-radius: 8px;
    transition: color .15s;
  }
  .icon-btn:hover { color: rgba(255,255,255,.7); }

  .task-list {
    padding: 28px 16px 40px;
    display: flex; flex-direction: column; gap: 14px;
  }

  .task-card {
    background: rgba(255,255,255,.05);
    border: 1px solid rgba(255,255,255,.09);
    border-radius: 20px;
    padding: 20px;
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    transition: border-color .2s, background .2s;
  }
  .task-card.claimed {
    background: rgba(255,255,255,.025);
    border-color: rgba(255,255,255,.05);
    opacity: .6;
  }
  .task-card:hover:not(.claimed) {
    border-color: rgba(255,255,255,.18);
    background: rgba(255,255,255,.07);
  }

  .task-row {
    display: flex; align-items: flex-start;
    justify-content: space-between; gap: 12px;
    margin-bottom: 8px;
  }
  .task-title {
    font-size: 15.5px; font-weight: 600; letter-spacing: -.15px;
  }
  .task-card.claimed .task-title {
    text-decoration: line-through;
    color: rgba(255,255,255,.35);
  }
  .task-desc {
    font-size: 13px; color: rgba(255,255,255,.4);
    line-height: 1.55; margin-bottom: 16px;
  }
  .task-card.claimed .task-desc { color: rgba(255,255,255,.2); }

  .pts-badge {
    flex-shrink: 0;
    padding: 3px 9px;
    background: rgba(255,255,255,.08);
    border: 1px solid rgba(255,255,255,.13);
    border-radius: 8px;
    font-size: 11.5px; font-weight: 700; letter-spacing: .3px;
  }
  .pts-badge.done {
    background: rgba(255,255,255,.03);
    border-color: rgba(255,255,255,.06);
    color: rgba(255,255,255,.3);
  }

  .btn-outline {
    width: 100%; padding: 10px;
    background: transparent;
    border: 1px solid rgba(255,255,255,.22);
    border-radius: 12px;
    color: #fff; font-size: 13px; font-weight: 600;
    cursor: pointer; letter-spacing: .2px;
    transition: background .15s, border-color .15s;
  }
  .btn-outline:hover:not(:disabled) {
    background: rgba(255,255,255,.06);
    border-color: rgba(255,255,255,.35);
  }
  .btn-outline:disabled {
    border-color: rgba(255,255,255,.07);
    color: rgba(255,255,255,.25);
    cursor: default;
  }

  /* ── Toast ─────────────────────────────────────────────────── */
  #toast {
    position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%) translateY(80px);
    z-index: 999;
    padding: 12px 20px;
    background: rgba(255,255,255,.1);
    border: 1px solid rgba(255,255,255,.16);
    border-radius: 14px;
    backdrop-filter: blur(20px);
    font-size: 14px; font-weight: 500;
    display: flex; align-items: center; gap: 10px;
    white-space: nowrap;
    transition: transform .35s cubic-bezier(.34,1.56,.64,1), opacity .3s;
    opacity: 0;
  }
  #toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
  #toast.error {
    background: rgba(255,80,80,.13);
    border-color: rgba(255,80,80,.28);
    color: #ff8888;
  }

  /* ── Divider label ─────────────────────────────────────────── */
  .screen-label {
    position: fixed; bottom: 16px; right: 16px;
    font-size: 10px; letter-spacing: .8px; text-transform: uppercase;
    color: rgba(255,255,255,.18); pointer-events: none; z-index: 200;
  }
</style>
</head>
<body>

<!-- Background -->
<div class="bg">
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>
  <div class="orb orb-3"></div>
</div>

<!-- Tab switcher -->
<div class="tab-bar" role="tablist">
  <button class="tab active" onclick="show('login')" id="tab-login">⬡ Login</button>
  <button class="tab"        onclick="show('tasks')" id="tab-tasks">✦ Tasks</button>
</div>

<!-- ══════════════════ LOGIN SCREEN ══════════════════ -->
<div class="screen active" id="login">
  <div class="card" id="loginCard">
    <div class="card-icon">⬡</div>

    <h1 id="cardTitle">Welcome back.</h1>
    <p class="subtitle" id="cardSub">Sign in to access your rewards.</p>

    <!-- Error -->
    <div class="error-banner" id="errorBanner">
      ⚠ Invalid credentials. Please try again.
    </div>

    <!-- Email -->
    <div class="field">
      <label>Email address</label>
      <div class="input-wrap">
        <span class="icon">✉</span>
        <input type="email" placeholder="you@example.com" autocomplete="email"/>
      </div>
    </div>

    <!-- Password -->
    <div class="field">
      <label>Password</label>
      <div class="input-wrap">
        <span class="icon">🔒</span>
        <input type="password" id="pwdInput" placeholder="••••••••"/>
        <button class="eye" onclick="togglePwd()" id="eyeBtn" title="Show/hide">👁</button>
      </div>
    </div>

    <!-- Referral (register only) -->
    <div class="field referral-field">
      <label>Referral Code</label>
      <div class="input-wrap">
        <span class="icon">#</span>
        <input type="text" placeholder="e.g. WELCOME2024" style="letter-spacing:2px; text-transform:uppercase"/>
      </div>
    </div>

    <!-- Submit -->
    <button class="btn-primary" id="submitBtn" onclick="handleSubmit()">Sign In</button>

    <!-- Toggle mode -->
    <div class="toggle-row">
      <span id="toggleLabel">Don't have an account?</span>
      <button onclick="toggleMode()" id="toggleBtn">Register</button>
    </div>
  </div>
</div>

<!-- ══════════════════ TASK SCREEN ══════════════════ -->
<div class="screen" id="tasks">
  <div style="width:100%">

    <!-- Header -->
    <div class="top-bar">
      <div class="top-bar-left">
        <h2>Rewards &amp; Tasks</h2>
        <div style="display:flex;align-items:center;gap:4px;margin-top:6px">
          <span class="points-chip">
            <span>✦</span>
            <span id="totalPts">340 pts</span>
          </span>
        </div>
      </div>
      <button class="icon-btn" title="Sign out" onclick="show('login')">⎋</button>
    </div>

    <!-- Task list -->
    <div class="task-list" id="taskList"></div>
  </div>
</div>

<!-- Toast -->
<div id="toast"></div>

<!-- Screen label watermark -->
<div class="screen-label">UI Preview · Flutter Rewards App</div>

<script>
// ── State ─────────────────────────────────────────────────────
let isRegister   = false;
let claimedTasks = new Set();
let totalPoints  = 340;

const TASKS = [
  { id: 1, title: 'Follow us on Twitter',      desc: 'Follow our official account and stay updated with the latest news.',   pts: 50  },
  { id: 2, title: 'Watch intro video',          desc: 'Watch the 60-second product walkthrough to earn bonus points.',        pts: 30  },
  { id: 3, title: 'Complete your profile',      desc: 'Add your display name and profile picture to unlock more tasks.',      pts: 20  },
  { id: 4, title: 'Refer a friend',             desc: 'Share your unique referral code and earn when they sign up.',           pts: 100 },
  { id: 5, title: 'Leave an app store review',  desc: 'Share your experience — honest reviews help the community grow.',      pts: 75  },
  { id: 6, title: 'Join the Discord server',    desc: 'Connect with other members and get exclusive early-access rewards.',   pts: 40  },
];

// ── Tab switching ─────────────────────────────────────────────
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.getElementById('tab-' + id).classList.add('active');
  if (id === 'tasks') renderTasks();
}

// ── Login helpers ─────────────────────────────────────────────
function toggleMode() {
  isRegister = !isRegister;
  const card = document.getElementById('loginCard');
  card.classList.toggle('show-referral', isRegister);
  document.getElementById('cardTitle').textContent  = isRegister ? 'Create account.' : 'Welcome back.';
  document.getElementById('cardSub').textContent    = isRegister ? 'You need a referral code to join.' : 'Sign in to access your rewards.';
  document.getElementById('submitBtn').textContent  = isRegister ? 'Create Account' : 'Sign In';
  document.getElementById('toggleLabel').textContent = isRegister ? 'Already have an account?' : "Don't have an account?";
  document.getElementById('toggleBtn').textContent  = isRegister ? 'Sign In' : 'Register';
  document.getElementById('errorBanner').style.display = 'none';
}

function togglePwd() {
  const inp = document.getElementById('pwdInput');
  const btn = document.getElementById('eyeBtn');
  if (inp.type === 'password') { inp.type = 'text';     btn.textContent = '🙈'; }
  else                         { inp.type = 'password'; btn.textContent = '👁';  }
}

function handleSubmit() {
  const btn = document.getElementById('submitBtn');
  btn.classList.add('loading');
  btn.textContent = '···';
  setTimeout(() => {
    btn.classList.remove('loading');
    btn.textContent = isRegister ? 'Create Account' : 'Sign In';
    show('tasks');
  }, 1100);
}

// ── Task helpers ──────────────────────────────────────────────
function renderTasks() {
  const list = document.getElementById('taskList');
  list.innerHTML = TASKS.map(t => {
    const done = claimedTasks.has(t.id);
    return \`
    <div class="task-card\${done ? ' claimed' : ''}" id="card-\${t.id}">
      <div class="task-row">
        <span class="task-title">\${t.title}</span>
        <span class="pts-badge\${done ? ' done' : ''}">\${done ? '✔ Done' : '+' + t.pts + ' pts'}</span>
      </div>
      <p class="task-desc">\${t.desc}</p>
      <button class="btn-outline" \${done ? 'disabled' : ''} onclick="claimTask(\${t.id}, \${t.pts})">
        \${done ? 'Claimed' : 'Claim Reward'}
      </button>
    </div>\`;
  }).join('');
  document.getElementById('totalPts').textContent = totalPoints + ' pts';
}

function claimTask(id, pts) {
  const btn = document.querySelector(\`#card-\${id} .btn-outline\`);
  if (!btn || btn.disabled) return;
  btn.textContent = '···';
  btn.disabled = true;
  // Simulate Cloud Function latency
  setTimeout(() => {
    claimedTasks.add(id);
    totalPoints += pts;
    renderTasks();
    toast('+' + pts + ' pts earned!', false);
  }, 900);
}

function toast(msg, isError) {
  const el = document.getElementById('toast');
  el.textContent = (isError ? '⚠ ' : '✦ ') + msg;
  el.className = 'show' + (isError ? ' error' : '');
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.className = ''; }, 3000);
}

// ── Init ──────────────────────────────────────────────────────
renderTasks();
</script>
</body>
</html>`;

router.get("/preview", (_req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(html);
});

export default router;
