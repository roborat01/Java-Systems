import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:8088');
const origin = process.argv[3] ?? 'http://localhost:5175';
const suffix = randomUUID().slice(0, 8);
const password = 'inventory-contract-check';
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j2n8AAAAASUVORK5CYII=',
  'base64',
);

function request(path, options = {}) {
  const { cookie, body, ...init } = options;
  const headers = { Origin: origin, ...init.headers };
  if (cookie) headers.Cookie = cookie;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    return fetch(new URL(path, base), { ...init, headers, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  }
  return fetch(new URL(path, base), { ...init, headers, body, signal: AbortSignal.timeout(8000) });
}

async function expectResponse(response, status) {
  assert.equal(response.status, status, response.ok ? undefined : await response.text());
  return response;
}

function session(response) {
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie ?? '', /; HttpOnly; SameSite=Strict/);
  return cookie.split(';', 1)[0];
}

function productForm(sku, quantity, image = false, remove = false) {
  const form = new FormData();
  form.set('name', 'Course test product');
  form.set('sku', sku);
  form.set('quantity', quantity);
  form.set('description', 'Created and removed by the inventory contract check.');
  if (image) form.set('image', new Blob([png], { type: 'image/png' }), 'product.png');
  if (remove) form.set('removeImage', 'true');
  return form;
}

await expectResponse(await request('/api/products'), 401);
await expectResponse(await request('/api/session', {
  method: 'POST', headers: { Origin: 'http://localhost:9999' }, body: { username: 'admin', password: 'admin' },
}), 403);
const adminLogin = await expectResponse(await request('/api/session', {
  method: 'POST', body: { username: 'admin', password: 'admin' },
}), 200);
const adminCookie = session(adminLogin);
const admin = await adminLogin.json();
assert.equal(admin.role, 'admin');
await expectResponse(await request(`/api/users/${admin.id}`, { method: 'DELETE', cookie: adminCookie }), 403);

let registered;
let created;
let product;
try {
  const signup = await expectResponse(await request('/api/signup', {
    method: 'POST',
    body: { username: `demo-${suffix}`, name: 'Demo user', email: `${suffix}@example.test`, password, role: 'admin' },
  }), 201);
  const userCookie = session(signup);
  registered = await signup.json();
  assert.equal(registered.role, 'user');
  assert.equal(registered.password, undefined);
  await expectResponse(await request('/api/users', { cookie: userCookie }), 403);

  const profile = new FormData();
  profile.set('name', 'Updated demo user');
  profile.set('email', registered.email);
  profile.set('image', new Blob([png], { type: 'image/png' }), 'profile.png');
  const updated = await (await expectResponse(await request('/api/profile', {
    method: 'PUT', cookie: userCookie, body: profile,
  }), 200)).json();
  assert.equal(updated.name, 'Updated demo user');
  await expectResponse(await request(updated.imageUrl, { cookie: userCookie }), 200);

  const sku = `TEST-${suffix.toUpperCase()}`;
  product = await (await expectResponse(await request('/api/products', {
    method: 'POST', cookie: userCookie, body: productForm(sku.toLowerCase(), '4', true),
  }), 201)).json();
  assert.equal(product.sku, sku);
  assert.equal(product.quantity, 4);
  await expectResponse(await request(product.imageUrl), 401);
  const picture = await expectResponse(await request(product.imageUrl, { cookie: adminCookie }), 200);
  assert.equal(picture.headers.get('content-type'), 'image/png');
  await expectResponse(await request('/api/products', {
    method: 'POST', cookie: userCookie, body: productForm(sku, '1'),
  }), 409);
  const revised = await (await expectResponse(await request(`/api/products/${product.id}`, {
    method: 'PUT', cookie: userCookie, body: productForm(sku, '10', false, true),
  }), 200)).json();
  assert.equal(revised.quantity, 10);
  assert.equal(revised.imageUrl, null);
  await expectResponse(await request(product.imageUrl, { cookie: userCookie }), 404);
  await expectResponse(await request(`/api/products/${product.id}`, { cookie: adminCookie }), 200);
  await expectResponse(await request(`/api/products/${product.id}`, {
    method: 'DELETE', cookie: userCookie,
  }), 204);
  product = undefined;

  created = await (await expectResponse(await request('/api/users', {
    method: 'POST', cookie: adminCookie,
    body: { username: `test-${suffix}`, name: 'Managed user', email: `test-${suffix}@example.test`, password, role: 'user' },
  }), 201)).json();
  const users = await (await expectResponse(await request('/api/users', { cookie: adminCookie }), 200)).json();
  assert.ok(users.some(user => user.id === created.id));
  const managed = await (await expectResponse(await request(`/api/users/${created.id}`, {
    method: 'PUT', cookie: adminCookie,
    body: { name: 'Managed user updated', email: created.email, role: 'user', password: password + '-updated' },
  }), 200)).json();
  assert.equal(managed.name, 'Managed user updated');
  await expectResponse(await request(`/api/users/${created.id}`, { method: 'DELETE', cookie: adminCookie }), 204);
  created = undefined;

  await expectResponse(await request('/api/session', { method: 'DELETE', cookie: userCookie }), 204);
  await expectResponse(await request('/api/session', { cookie: userCookie }), 401);
  console.log('Inventory contract passed: sessions, profile and product images, shared product CRUD, and admin user management.');
} finally {
  if (product) await request(`/api/products/${product.id}`, { method: 'DELETE', cookie: adminCookie });
  if (created) await request(`/api/users/${created.id}`, { method: 'DELETE', cookie: adminCookie });
  if (registered) await request(`/api/users/${registered.id}`, { method: 'DELETE', cookie: adminCookie });
  await request('/api/session', { method: 'DELETE', cookie: adminCookie });
}
