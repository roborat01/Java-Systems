import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const executable = process.env.JAVA_HOME
  ? join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
  : 'java';
const springJar = process.argv[2] ?? '../task-api-spring/target/task-api-spring.jar';
const quarkusJar = 'target/quarkus-app/quarkus-run.jar';
const sample = { id: 1, title: 'Compare runtimes', complete: false };

async function freePort() {
  const socket = createServer().listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const { port } = socket.address();
  await new Promise(resolve => socket.close(resolve));
  return port;
}

async function run(mode) {
  const port = await freePort();
  const path = `http://127.0.0.1:${port}/api/tasks`;
  const args = mode === 'spring'
    ? ['-jar', springJar, '--server.port=' + port]
    : ['-Dquarkus.http.port=' + port, '-Dcomparison.task-title=' + sample.title, '-jar', quarkusJar];
  const started = performance.now();
  const app = spawn(executable, args, { windowsHide: true });
  let output = '';
  app.stdout.on('data', data => { output += data; });
  app.stderr.on('data', data => { output += data; });
  const ended = once(app, 'exit');
  // Handle launch errors immediately, then observe them through ended when closing.
  void ended.catch(() => {});

  try {
    let ready;
    while (performance.now() - started < 30_000 && !ready && app.exitCode === null) {
      ready = await fetch(path, { signal: AbortSignal.timeout(400) }).catch(() => null);
      if (ready?.ok) break;
      ready = null;
      await delay(60);
    }
    assert.ok(ready, output);
    assert.match(ready.headers.get('content-type') ?? '', /^application\/json/i);
    const startup = Math.round(performance.now() - started);
    const initial = await ready.json();

    if (mode === 'spring') {
      assert.deepEqual(initial, []);
      const created = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: sample.title }),
        signal: AbortSignal.timeout(5000),
      });
      assert.equal(created.status, 201);
    } else {
      assert.deepEqual(initial, [sample]);
    }

    const list = await fetch(path, { signal: AbortSignal.timeout(5000) });
    assert.equal(list.status, 200);
    assert.deepEqual(await list.json(), [sample]);
    return startup;
  } finally {
    if (app.exitCode === null) app.kill();
    await ended;
  }
}

const spring = [];
const quarkus = [];
for (let trial = 0; trial < 3; trial++) {
  spring.push(await run('spring'));
  quarkus.push(await run('quarkus'));
}
spring.sort((a, b) => a - b);
quarkus.sort((a, b) => a - b);
console.log('GET /api/tasks returned the same sample JSON in all trials.');
console.log(`Spring Boot median time to HTTP response: ${spring[1]} ms`);
console.log(`Quarkus median time to HTTP response: ${quarkus[1]} ms`);
