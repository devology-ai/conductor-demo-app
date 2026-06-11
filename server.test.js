const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const app = require('./server');

let server;
let baseUrl;

before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
});

test('PATCH /api/tasks/:id renames a task', async () => {
  const res = await fetch(`${baseUrl}/api/tasks/1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Renamed task' }),
  });
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.strictEqual(body.id, 1);
  assert.strictEqual(body.title, 'Renamed task');
});

test('PATCH /api/tasks/:id returns 400 on empty title', async () => {
  const res = await fetch(`${baseUrl}/api/tasks/1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '   ' }),
  });
  assert.strictEqual(res.status, 400);
});

test('PATCH /api/tasks/:id returns 400 on missing title', async () => {
  const res = await fetch(`${baseUrl}/api/tasks/1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.strictEqual(res.status, 400);
});

test('PATCH /api/tasks/:id returns 404 on unknown id', async () => {
  const res = await fetch(`${baseUrl}/api/tasks/9999`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Nope' }),
  });
  assert.strictEqual(res.status, 404);
});
