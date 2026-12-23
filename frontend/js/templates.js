window.VibeTemplates = {
  starter: {
    title: 'VibeCode Starter App',
    html: `<main class="hero">
  <div class="card">
    <span class="badge">⚡ VibeCode Studio Live</span>
    <h1>Build Web Apps at the Speed of Thought</h1>
    <p>Type any idea in the AI Vibe Assistant on the left, or edit the HTML, CSS, and JS tabs directly.</p>
    <div class="actions">
      <button id="counterBtn" class="primary-btn">Clicked 0 times</button>
      <button id="themeBtn" class="ghost-btn">Toggle Glow</button>
    </div>
  </div>
</main>`,
    css: `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: 'Inter', system-ui, sans-serif;
  background: radial-gradient(circle at top, #1e1b4b, #090d16 70%);
  color: #f8fafc;
  padding: 24px;
}

.card {
  max-width: 540px;
  text-align: center;
  padding: 40px 32px;
  border-radius: 20px;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.2);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  transition: box-shadow 0.3s ease, border-color 0.3s ease;
}

.card.glow {
  border-color: rgba(129, 140, 248, 0.75);
  box-shadow: 0 0 45px rgba(99, 102, 241, 0.45);
}

.badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(99, 102, 241, 0.2);
  color: #c7d2fe;
  margin-bottom: 18px;
}

h1 {
  font-size: 2rem;
  line-height: 1.2;
  margin-bottom: 14px;
}

p {
  color: #94a3b8;
  line-height: 1.6;
  margin-bottom: 24px;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

button {
  border: none;
  border-radius: 10px;
  padding: 11px 20px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

button:active {
  transform: scale(0.97);
}

.primary-btn {
  background: #6366f1;
  color: #fff;
}

.ghost-btn {
  background: rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
}`,
    js: `let count = 0;
const counterBtn = document.getElementById('counterBtn');
const themeBtn = document.getElementById('themeBtn');
const card = document.querySelector('.card');

counterBtn.addEventListener('click', () => {
  count += 1;
  counterBtn.textContent = \`Clicked \${count} \${count === 1 ? 'time' : 'times'}\`;
  console.log('Button clicked:', count);
});

themeBtn.addEventListener('click', () => {
  card.classList.toggle('glow');
});`
  },

  landing: {
    title: 'SaaS Landing Page',
    html: `<nav class="nav">
  <div class="logo">NovaFlow</div>
  <div class="links">
    <a href="#features">Features</a>
    <a href="#pricing">Pricing</a>
    <button id="ctaTop" class="btn-primary">Get Started</button>
  </div>
</nav>
<section class="hero">
  <h1>Ship Faster with AI-Powered Workflows</h1>
  <p>Automate repetitive engineering tasks, monitor deployments in real time, and collaborate from anywhere.</p>
  <button id="heroBtn" class="btn-primary btn-lg">Start Free Trial</button>
  <p id="trialNote" class="trial-note"></p>
</section>
<section id="features" class="grid">
  <article class="feature"><h3>Instant Deploys</h3><p>Push to Git and go live globally in under 15 seconds.</p></article>
  <article class="feature"><h3>Smart Analytics</h3><p>Track latency, error spikes, and user funnels live.</p></article>
  <article class="feature"><h3>Team Sync</h3><p>Built-in review previews for every pull request.</p></article>
</section>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; }
.nav { display: flex; justify-content: space-between; align-items: center; padding: 20px 8%; border-bottom: 1px solid #1e293b; }
.logo { font-weight: 800; font-size: 1.25rem; color: #818cf8; }
.links { display: flex; align-items: center; gap: 20px; }
.links a { color: #cbd5e1; text-decoration: none; font-size: 0.95rem; }
.hero { text-align: center; padding: 80px 8% 50px; max-width: 820px; margin: 0 auto; }
.hero h1 { font-size: 2.75rem; line-height: 1.15; margin-bottom: 16px; }
.hero p { color: #94a3b8; font-size: 1.1rem; margin-bottom: 26px; }
.btn-primary { background: #6366f1; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-lg { padding: 14px 26px; font-size: 1rem; }
.trial-note { margin-top: 14px; color: #34d399; font-weight: 500; min-height: 22px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; padding: 30px 8% 70px; }
.feature { background: #1e293b; padding: 24px; border-radius: 14px; border: 1px solid #334155; }
.feature h3 { margin-bottom: 8px; }
.feature p { color: #94a3b8; font-size: 0.95rem; }`,
    js: `function activateTrial() {
  document.getElementById('trialNote').textContent = '✓ Free 14-day workspace activated!';
}
document.getElementById('heroBtn').addEventListener('click', activateTrial);
document.getElementById('ctaTop').addEventListener('click', activateTrial);`
  },

  todo: {
    title: 'Modern Task Manager',
    html: `<div class="app">
  <h1>Task Flow</h1>
  <form id="taskForm" class="form">
    <input id="taskInput" type="text" placeholder="Add a new task..." required />
    <button type="submit">Add</button>
  </form>
  <ul id="taskList" class="list"></ul>
  <p id="taskStats" class="stats">0 tasks remaining</p>
</div>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0f172a; font-family: system-ui, sans-serif; color: #f8fafc; padding: 20px; }
.app { width: 100%; max-width: 440px; background: #1e293b; padding: 28px; border-radius: 16px; border: 1px solid #334155; }
h1 { margin-bottom: 18px; font-size: 1.5rem; }
.form { display: flex; gap: 8px; margin-bottom: 18px; }
input { flex: 1; padding: 10px 12px; border-radius: 8px; border: 1px solid #475569; background: #0f172a; color: #fff; }
button { padding: 10px 16px; border-radius: 8px; border: none; background: #6366f1; color: #fff; font-weight: 600; cursor: pointer; }
.list { list-style: none; display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; padding: 0; }
.item { display: flex; justify-content: space-between; align-items: center; background: #0f172a; padding: 10px 12px; border-radius: 8px; }
.item.done span { text-decoration: line-through; color: #64748b; }
.item span { cursor: pointer; flex: 1; }
.del { background: #ef4444; padding: 4px 10px; font-size: 12px; }
.stats { color: #94a3b8; font-size: 0.9rem; }`,
    js: `const tasks = [{ text: 'Connect Frontend & Backend', done: true }, { text: 'Demo VibeCode Studio in Viva', done: false }];
const form = document.getElementById('taskForm');
const input = document.getElementById('taskInput');
const list = document.getElementById('taskList');
const stats = document.getElementById('taskStats');

function render() {
  list.innerHTML = '';
  tasks.forEach((t, idx) => {
    const li = document.createElement('li');
    li.className = 'item' + (t.done ? ' done' : '');
    const span = document.createElement('span');
    span.textContent = t.text;
    span.onclick = () => { tasks[idx].done = !tasks[idx].done; render(); };
    const del = document.createElement('button');
    del.className = 'del';
    del.textContent = 'Delete';
    del.onclick = () => { tasks.splice(idx, 1); render(); };
    li.append(span, del);
    list.appendChild(li);
  });
  const remaining = tasks.filter(t => !t.done).length;
  stats.textContent = \`\${remaining} \${remaining === 1 ? 'task' : 'tasks'} remaining\`;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = input.value.trim();
  if (!val) return;
  tasks.unshift({ text: val, done: false });
  input.value = '';
  render();
});

render();`
  },

  calculator: {
    title: 'Glassmorphism Calculator',
    html: `<div class="calc">
  <input id="display" class="display" type="text" value="0" readonly />
  <div class="keys">
    <button data-val="C" class="fn">C</button>
    <button data-val="DEL" class="fn">⌫</button>
    <button data-val="/" class="op">÷</button>
    <button data-val="*" class="op">×</button>
    <button data-val="7">7</button><button data-val="8">8</button><button data-val="9">9</button><button data-val="-" class="op">−</button>
    <button data-val="4">4</button><button data-val="5">5</button><button data-val="6">6</button><button data-val="+" class="op">+</button>
    <button data-val="1">1</button><button data-val="2">2</button><button data-val="3">3</button><button data-val="=" class="eq">=</button>
    <button data-val="0" class="zero">0</button><button data-val=".">.</button>
  </div>
</div>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: linear-gradient(135deg, #0f172a, #1e1b4b); font-family: system-ui, sans-serif; }
.calc { width: 300px; padding: 20px; border-radius: 20px; background: rgba(30, 41, 59, 0.78); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
.display { width: 100%; height: 60px; margin-bottom: 14px; border: none; border-radius: 12px; background: #0f172a; color: #f8fafc; font-size: 1.8rem; text-align: right; padding: 0 14px; box-sizing: border-box; }
.keys { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
button { height: 52px; border: none; border-radius: 12px; background: #334155; color: #fff; font-size: 1.1rem; font-weight: 600; cursor: pointer; }
button:hover { opacity: 0.9; }
.op { background: #6366f1; }
.fn { background: #475569; }
.eq { background: #10b981; grid-row: span 2; height: auto; }
.zero { grid-column: span 2; }`,
    js: `const display = document.getElementById('display');
let expr = '';

function safeEval(input) {
  if (!/^[0-9+\-*/.() ]+$/.test(input)) return 'Error';
  try {
    const result = Function('"use strict"; return (' + input + ')')();
    return Number.isFinite(result) ? String(Number(result.toFixed(8))) : 'Error';
  } catch {
    return 'Error';
  }
}

document.querySelectorAll('.keys button').forEach(btn => {
  btn.addEventListener('click', () => {
    const v = btn.dataset.val;
    if (v === 'C') { expr = ''; display.value = '0'; return; }
    if (v === 'DEL') { expr = expr.slice(0, -1); display.value = expr || '0'; return; }
    if (v === '=') { expr = safeEval(expr || '0'); display.value = expr; return; }
    expr = (expr === 'Error' ? '' : expr) + v;
    display.value = expr;
  });
});`
  },

  portfolio: {
    title: 'Developer Portfolio',
    html: `<main class="wrap">
  <header class="header">
    <h1>Aditya Dube</h1>
    <p class="role">Full-Stack Web Developer (MERN + AI)</p>
  </header>
  <section class="skills">
    <span>HTML5</span><span>CSS3</span><span>JavaScript</span><span>Node.js</span><span>Express</span><span>MongoDB</span>
  </section>
  <section class="projects">
    <div class="card"><h3>VibeCode Studio</h3><p>AI-powered browser code editor with live preview and instant error auto-fix.</p></div>
    <div class="card"><h3>E-Commerce Platform</h3><p>Full-stack storefront with authentication, cart, filtering, and checkout flow.</p></div>
  </section>
</main>`,
    css: `body { margin: 0; background: #090d16; color: #f8fafc; font-family: system-ui, sans-serif; padding: 40px 20px; }
.wrap { max-width: 780px; margin: 0 auto; }
.header h1 { font-size: 2.4rem; margin-bottom: 6px; }
.role { color: #818cf8; font-size: 1.1rem; margin-bottom: 24px; }
.skills { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 32px; }
.skills span { background: #1e293b; border: 1px solid #334155; padding: 6px 14px; border-radius: 999px; font-size: 0.9rem; }
.projects { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.card { background: #111827; border: 1px solid #243047; padding: 22px; border-radius: 14px; }
.card p { color: #94a3b8; line-height: 1.5; margin-top: 8px; }`,
    js: `console.log('Portfolio loaded cleanly');`
  }
};
