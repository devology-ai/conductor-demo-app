const { test, after } = require('node:test');
const assert = require('node:assert');
const app = require('./server');

const server = app.listen(0);
after(() => server.close());

function baseUrl() {
  return `http://127.0.0.1:${server.address().port}`;
}

test('unknown /api routes return JSON 404', async () => {
  const res = await fetch(`${baseUrl()}/api/does-not-exist`);
  assert.strictEqual(res.status, 404);
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.deepStrictEqual(await res.json(), { error: 'not found' });
});
