import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const origin = new URL(process.argv[2] ?? 'http://localhost:8087');
const request = (path, options) => fetch(new URL(path, origin), {
  ...options, signal: AbortSignal.timeout(5000),
});
const book = (slotId, key) => request(`/api/slots/${slotId}/bookings`, {
  method: 'POST', headers: { 'Idempotency-Key': key },
});
const slots = await (await request('/api/slots')).json();
const [first, second] = slots.filter(slot => slot.available);
assert.ok(first && second, 'This check needs two available slots.');

assert.equal((await book(first.id, 'bad-key')).status, 400);

const keys = [randomUUID(), randomUUID()];
const competing = await Promise.all(keys.map(key => book(first.id, key)));
assert.deepEqual(competing.map(reply => reply.status).sort(), [201, 409]);
const winner = competing.findIndex(reply => reply.status === 201);
assert.equal((await competing[1 - winner].json()).error.code, 'SLOT_TAKEN');
const booking = await competing[winner].json();
assert.equal(booking.id, keys[winner]);
assert.equal(booking.slotId, first.id);
const replay = await book(first.id, keys[winner]);
assert.equal(replay.status, 200);
assert.deepEqual(await replay.json(), booking);
const misuse = await book(second.id, keys[winner]);
assert.equal(misuse.status, 409);
assert.equal((await misuse.json()).error.code, 'KEY_REUSED');
assert.equal((await book(2147483647, randomUUID())).status, 404);
console.log('One winner (201), one conflict (409), and one matching replay (200).');

const sameKey = randomUUID();
const repeated = await Promise.all([book(second.id, sameKey), book(second.id, sameKey)]);
assert.deepEqual(repeated.map(reply => reply.status).sort(), [200, 201]);
assert.deepEqual(await repeated[0].json(), await repeated[1].json());
console.log('Two simultaneous requests with the same key returned the same booking.');

for (const id of [booking.id, sameKey]) {
  const deadline = Date.now() + 10_000;
  let done = false;
  while (Date.now() < deadline) {
    const result = await request(`/api/bookings/${id}/confirmation`);
    assert.equal(result.status, 200);
    const { status } = await result.json();
    assert.ok(status === 'queued' || status === 'processed');
    if (status === 'processed') {
      done = true;
      break;
    }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(done, 'The confirmation job did not finish.');
}

const finalSlots = await (await request('/api/slots')).json();
assert.equal(finalSlots.find(slot => slot.id === first.id).available, false);
assert.equal(finalSlots.find(slot => slot.id === second.id).available, false);
console.log('Both bookings have one processed confirmation and now appear unavailable.');
