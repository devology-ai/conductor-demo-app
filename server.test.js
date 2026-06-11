const { test } = require('node:test');
const assert = require('node:assert');
const app = require('./server');

function listen() {
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

test('unknown /api routes return JSON 404', async () => {
  const server = await listen();
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/does-not-exist`);
    assert.strictEqual(res.status, 404);
    assert.deepStrictEqual(await res.json(), { error: 'not found' });
  } finally {
    server.close();
  }
});
