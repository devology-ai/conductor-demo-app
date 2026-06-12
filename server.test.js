const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('./server');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
});

test('unknown /api routes return JSON 404', async () => {
  const res = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.strictEqual(res.status, 404);
  assert.strictEqual(res.headers.get('content-type').split(';')[0], 'application/json');
  assert.deepStrictEqual(await res.json(), { error: 'not found' });
});
