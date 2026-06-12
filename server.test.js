const test = require('node:test');
const assert = require('node:assert');
const app = require('./server');

// Spin up the app on an ephemeral port for each test run.
function listen() {
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

async function api(server, path, options) {
  const { port } = server.address();
  const res = await fetch(`http://127.0.0.1:${port}${path}`, options);
  return { status: res.status, body: await res.json() };
}

function counts(tasks) {
  const open = tasks.filter((t) => !t.done).length;
  return { open, done: tasks.length - open };
}

test('GET /api/tasks exposes done flags so the counter can be computed', async () => {
  const server = await listen();
  try {
    const { body: tasks } = await api(server, '/api/tasks');
    assert.ok(Array.isArray(tasks));
    for (const t of tasks) {
      assert.strictEqual(typeof t.done, 'boolean');
    }
  } finally {
    server.close();
  }
});

test('counter reflects new and completed tasks', async () => {
  const server = await listen();
  try {
    const before = counts((await api(server, '/api/tasks')).body);

    // Adding a task increases the open count.
    const { body: created } = await api(server, '/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Count me' }),
    });
    assert.strictEqual(created.done, false);

    const afterAdd = counts((await api(server, '/api/tasks')).body);
    assert.strictEqual(afterAdd.open, before.open + 1);
    assert.strictEqual(afterAdd.done, before.done);

    // Completing it moves one from open to done.
    await api(server, `/api/tasks/${created.id}/done`, { method: 'PATCH' });

    const afterDone = counts((await api(server, '/api/tasks')).body);
    assert.strictEqual(afterDone.open, before.open);
    assert.strictEqual(afterDone.done, before.done + 1);
  } finally {
    server.close();
  }
});
