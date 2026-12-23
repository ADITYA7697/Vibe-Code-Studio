const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { app } = require('../index');
const geminiService = require('../services/geminiService');

let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns running status and JSON metadata', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.app, 'VibeCode Studio Backend');
  assert.equal(body.status, 'running');
  assert.equal(typeof body.geminiConfigured, 'boolean');
  assert.equal(typeof body.model, 'string');
});

test('GET / serves the connected VibeCode Studio Frontend HTML', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const ct = res.headers.get('content-type') || '';
  assert.ok(ct.includes('text/html'), `Expected text/html, got ${ct}`);
  const html = await res.text();
  assert.ok(html.includes('VibeCode Studio'), 'Frontend title missing');
  assert.ok(html.includes('js/api.js'), 'API client script missing');
});

test('GET /css/styles.css and /js/app.js serve frontend assets cleanly', async () => {
  const cssRes = await fetch(`${baseUrl}/css/styles.css`);
  assert.equal(cssRes.status, 200);
  const jsRes = await fetch(`${baseUrl}/js/app.js`);
  assert.equal(jsRes.status, 200);
});

test('POST /api/ai/generate validates empty prompt with HTTP 400', async () => {
  const res = await fetch(`${baseUrl}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: '   ' })
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.ok(body.error.includes('Prompt'));
});

test('POST /api/ai/fix validates missing errorMessage with HTTP 400', async () => {
  const res = await fetch(`${baseUrl}/api/ai/fix`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentCode: { html: '', css: '', js: '' } })
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('geminiService.parseJsonResponse cleanly parses both raw JSON and fenced JSON', () => {
  const raw = JSON.stringify({
    html: '<h1>Hello</h1>',
    css: 'h1 { color: red; }',
    js: 'console.log(1);',
    summary: 'Built greeting'
  });
  const parsed1 = geminiService.parseJsonResponse(raw);
  assert.equal(parsed1.html, '<h1>Hello</h1>');
  assert.equal(parsed1.summary, 'Built greeting');

  const fenced = '```json\n' + raw + '\n```';
  const parsed2 = geminiService.parseJsonResponse(fenced);
  assert.equal(parsed2.css, 'h1 { color: red; }');
});

test('GET /api/projects rejects unauthenticated requests with HTTP 401', async () => {
  const res = await fetch(`${baseUrl}/api/projects`);
  assert.equal(res.status, 401);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('Unknown API routes return structured JSON 404', async () => {
  const res = await fetch(`${baseUrl}/api/non-existent-route`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.success, false);
});
