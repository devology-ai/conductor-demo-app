const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('./server');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

function postTask(body) {
  return fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('rejects a missing title with 400', async () => {
  const res = await postTask({});
  assert.strictEqual(res.status, 400);
  const json = await res.json();
  assert.ok(json.error);
});

test('rejects a non-string title with 400', async () => {
  const res = await postTask({ title: 42 });
  assert.strictEqual(res.status, 400);
  const json = await res.json();
  assert.ok(json.error);
});

test('rejects a whitespace-only title with 400', async () => {
  const res = await postTask({ title: '   ' });
  assert.strictEqual(res.status, 400);
  const json = await res.json();
  assert.ok(json.error);
});

test('accepts a valid title and trims it', async () => {
  const res = await postTask({ title: '  Write tests  ' });
  assert.strictEqual(res.status, 201);
  const json = await res.json();
  assert.strictEqual(json.title, 'Write tests');
  assert.strictEqual(json.done, false);
});
