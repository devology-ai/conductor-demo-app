const { test } = require('node:test');
const assert = require('node:assert');
const app = require('../server');

// Start the app on an ephemeral port and return its base URL.
function start() {
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

// The open/done counter shown above the task list is derived from the
// `done` flags returned by GET /api/tasks, so verify those counts move
// correctly as tasks are added and completed.
test('GET /api/tasks reports open/done counts that change as tasks change', async () => {
  const { server, base } = await start();
  try {
    const counts = async () => {
      const tasks = await (await fetch(`${base}/api/tasks`)).json();
      const done = tasks.filter((t) => t.done).length;
      return { open: tasks.length - done, done };
    };

    assert.deepStrictEqual(await counts(), { open: 2, done: 0 });

    const created = await (await fetch(`${base}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Write the counter' }),
    })).json();
    assert.deepStrictEqual(await counts(), { open: 3, done: 0 });

    await fetch(`${base}/api/tasks/${created.id}/done`, { method: 'PATCH' });
    assert.deepStrictEqual(await counts(), { open: 2, done: 1 });
  } finally {
    server.close();
  }
});
