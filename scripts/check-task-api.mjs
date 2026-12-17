import assert from 'node:assert/strict';

const baseUrl = new URL(process.argv[2] ?? 'http://localhost:8080');
const collection = '/api/tasks';
const localOrigin = 'http://localhost:5174';

function request(path, { method = 'GET', body, headers = {} } = {}) {
  return fetch(new URL(path, baseUrl), {
    method,
    headers: body === undefined ? headers : { 'Content-Type': 'application/json; charset=UTF-8', ...headers },
    body,
    signal: AbortSignal.timeout(5000),
  });
}

async function json(response, status) {
  assert.equal(response.status, status, `${response.url} returned HTTP ${response.status}; expected ${status}`);
  assert.match(response.headers.get('content-type') ?? '', /^application\/json(?:;|$)/i);
  return response.json();
}

async function expectError(response, status, code, message) {
  const body = await json(response, status);
  assert.deepEqual(body, { error: { code, message } });
}

assert.deepEqual(await json(await request(collection), 200), [], 'Start a fresh backend before running these checks.');

const create = (body, headers) => request(collection, { method: 'POST', body, headers });
const complete = (id, body) => request(`${collection}/${id}`, { method: 'PATCH', body });

for (const body of ['', 'null', '[]', '{', '{} {}', '{"title":"Review Java"} true']) {
  await expectError(await create(body), 400, 'INVALID_JSON', 'Send a valid JSON object.');
}
for (const title of [undefined, null, 7, ' \t\r\n ']) {
  await expectError(await create(JSON.stringify({ title })), 400, 'INVALID_TITLE', 'A task title is required.');
}
for (const failure of [
  request(collection, { method: 'POST' }),
  create('invalid JSON', { 'Content-Type': 'text/plain' }),
]) {
  await expectError(await failure, 415, 'UNSUPPORTED_MEDIA_TYPE', 'Use Content-Type: application/json.');
}

for (const id of ['0', '2147483648', '-1', '+1', 'abc']) {
  await expectError(await complete(id), 400, 'INVALID_ID', 'Use a positive 32-bit integer task ID.');
}
for (const value of [undefined, null, 'true', false]) {
  await expectError(await complete('99', JSON.stringify({ complete: value })), 400, 'INVALID_COMPLETE',
    'Set complete to true.');
}
await expectError(await complete('99', '{"complete":true}'), 404, 'TASK_NOT_FOUND', 'Task not found.');
for (const path of ['/api/tasks-other', '/error']) {
  await expectError(await request(path), 404, 'ROUTE_NOT_FOUND', 'Route not found.');
}

const deleteTasks = await request(collection, { method: 'DELETE' });
assert.equal(deleteTasks.headers.get('allow'), 'GET, POST, OPTIONS');
await expectError(deleteTasks, 405, 'METHOD_NOT_ALLOWED', 'This method is not allowed for the route.');
const head = await request(collection, { method: 'HEAD' });
assert.equal(head.status, 405);
assert.equal(await head.text(), '');

const preflight = await request(collection + '/1', {
  method: 'OPTIONS',
  headers: {
    Origin: localOrigin,
    'Access-Control-Request-Method': 'PATCH',
    'Access-Control-Request-Headers': 'content-type',
  },
});
assert.equal(preflight.status, 204);
assert.equal(await preflight.text(), '');
assert.equal(preflight.headers.get('access-control-allow-origin'), localOrigin);
assert.match(preflight.headers.get('access-control-allow-methods') ?? '', /\bPATCH\b/);
assert.match(preflight.headers.get('access-control-allow-headers') ?? '', /^content-type$/i);

const invalidWithOrigin = await create('{}', { Origin: localOrigin });
assert.equal(invalidWithOrigin.headers.get('access-control-allow-origin'), localOrigin);
assert.match(invalidWithOrigin.headers.get('vary') ?? '', /\borigin\b/i);
await expectError(invalidWithOrigin, 400, 'INVALID_TITLE', 'A task title is required.');
const foreign = await request(collection, { headers: { Origin: 'http://localhost:9000' } });
assert.equal(foreign.headers.get('access-control-allow-origin'), null);
assert.deepEqual(await json(foreign, 200), []);

const first = { id: 1, title: 'Review Java ☕', complete: false };
const second = { id: 2, title: 'Compare controllers', complete: false };
assert.deepEqual(await json(await create(JSON.stringify({ title: ' \t' + first.title + '\n', ignored: true })), 201), first);
assert.deepEqual(await json(await create(JSON.stringify({ title: second.title })), 201), second);

const done = { ...first, complete: true };
assert.deepEqual(await json(await complete('1', '{"complete":true}'), 200), done);
assert.deepEqual(await json(await complete('1', '{"complete":true}'), 200), done);
assert.deepEqual(await json(await request(collection), 200), [second, done]);

console.log(`Task API contract passed at ${baseUrl.origin}.`);
