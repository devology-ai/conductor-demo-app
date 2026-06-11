const { test } = require('node:test');
const assert = require('node:assert');
const app = require('./server');

// Start the app on an ephemeral port for the duration of the suite.
let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      base = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

test.after(() => server.close());

// The open/done counter in the UI is derived from the `done` flag each task
// reports, so verify that flag stays accurate as tasks are added and completed.
test('tasks report open/done state used by the counter', async () => {
  const initial = await (await fetch(`${base}/api/tasks`)).json();
  const open = (list) => list.filter((t) => !t.done).length;
  const done = (list) => list.filter((t) => t.done).length;

  const startOpen = open(initial);
  const startDone = done(initial);

  // Adding a task increases the open count by one.
  const created = await (
    await fetch(`${base}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Counter test task' }),
    })
  ).json();
  assert.strictEqual(created.done, false);

  let list = await (await fetch(`${base}/api/tasks`)).json();
  assert.strictEqual(open(list), startOpen + 1);
  assert.strictEqual(done(list), startDone);

  // Marking it done moves it from open to done.
  await fetch(`${base}/api/tasks/${created.id}/done`, { method: 'PATCH' });
  list = await (await fetch(`${base}/api/tasks`)).json();
  assert.strictEqual(open(list), startOpen);
  assert.strictEqual(done(list), startDone + 1);
});
