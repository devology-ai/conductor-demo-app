const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../server');

let server;
let base;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      base = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(() => {
  server.close();
});

test('DELETE /api/tasks/:id removes the task and returns 204', async () => {
  const created = await fetch(`${base}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'delete me' }),
  }).then((r) => r.json());

  const res = await fetch(`${base}/api/tasks/${created.id}`, { method: 'DELETE' });
  assert.strictEqual(res.status, 204);

  const tasks = await fetch(`${base}/api/tasks`).then((r) => r.json());
  assert.ok(!tasks.some((t) => t.id === created.id));
});

test('DELETE /api/tasks/:id returns 404 for an unknown id', async () => {
  const res = await fetch(`${base}/api/tasks/999999`, { method: 'DELETE' });
  assert.strictEqual(res.status, 404);
});
