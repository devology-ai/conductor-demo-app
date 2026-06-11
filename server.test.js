const { test } = require('node:test');
const assert = require('node:assert');
const app = require('./server');

// Start the app on an ephemeral port for each test run.
function withServer(fn) {
  return async () => {
    const server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
      await fn(base);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  };
}

function counts(tasks) {
  const open = tasks.filter((t) => !t.done).length;
  return { open, done: tasks.length - open };
}

test('GET /api/tasks reports done state for the counter', withServer(async (base) => {
  const tasks = await (await fetch(`${base}/api/tasks`)).json();
  assert.deepStrictEqual(counts(tasks), { open: 2, done: 0 });
}));

test('adding a task increases the open count', withServer(async (base) => {
  await fetch(`${base}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'New task' }),
  });
  const tasks = await (await fetch(`${base}/api/tasks`)).json();
  assert.deepStrictEqual(counts(tasks), { open: 3, done: 0 });
}));

test('marking a task done moves it from open to done', withServer(async (base) => {
  const tasks = await (await fetch(`${base}/api/tasks`)).json();
  const id = tasks.find((t) => !t.done).id;
  await fetch(`${base}/api/tasks/${id}/done`, { method: 'PATCH' });
  const after = await (await fetch(`${base}/api/tasks`)).json();
  const c = counts(after);
  assert.strictEqual(c.done, 1);
  assert.strictEqual(c.open, after.length - 1);
}));
