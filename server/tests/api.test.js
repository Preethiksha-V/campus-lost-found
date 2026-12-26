/**
 * End-to-end API tests. They need MySQL running and seeded (npm run db:init).
 * Each run creates its own users and deletes them, with their items, at the end.
 */
process.env.NODE_ENV = 'development';
process.env.EMAIL_HOST = ''; // Never send real email from tests

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const app = require('../app');
const pool = require('../config/db');

const run = Date.now().toString().slice(-8);
const PASSWORD = 'Password@123';
let server;
let base;
const state = {};

async function api(method, path, { token, body } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, body: await res.json() };
}

const person = (tag, overrides = {}) => ({
  full_name: `Test ${tag}`,
  email: `test.${tag}.${run}@vitstudent.ac.in`,
  password: PASSWORD,
  role: 'STUDENT',
  vit_id: `T${tag}${run}`.toUpperCase(),
  department: 'SCOPE',
  ...overrides
});

async function requestOtp(user) {
  const res = await api('POST', '/auth/register-request', { body: user });
  assert.equal(res.status, 200, res.body.message);
  return res.body.devOtp;
}

const login = async (email) =>
  (await api('POST', '/auth/login', { body: { email, password: PASSWORD } })).body.token;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await pool.query('DELETE FROM custody_logs WHERE item_id IN (SELECT id FROM items WHERE reporter_id IN (SELECT id FROM users WHERE email LIKE ?))', [`test.%.${run}@%`]);
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`test.%.${run}@%`]);
  await pool.query('DELETE FROM otp_verifications WHERE email LIKE ?', [`test.%.${run}@%`]);
  await pool.end();
  await new Promise((resolve) => server.close(resolve));
});

test('only VIT email addresses can register', async () => {
  const res = await api('POST', '/auth/register-request', { body: person('x', { email: 'someone@gmail.com' }) });
  assert.equal(res.status, 400);
});

test('a student cannot become an admin at the code step', async () => {
  const user = person('finder');
  const otp = await requestOtp(user);

  for (const role of ['ADMIN', 'SECURITY_STAFF', 'FACULTY']) {
    const res = await api('POST', '/auth/register-verify', { body: { ...user, role, otp } });
    assert.equal(res.status, 400, `${role} should be refused`);
  }

  const ok = await api('POST', '/auth/register-verify', { body: { ...user, otp } });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.user.role, 'STUDENT');
  state.finder = { ...user, token: ok.body.token };
});

test('security staff need an admin to activate them', async () => {
  const user = person('guard', { email: `test.guard.${run}@vit.ac.in`, role: 'SECURITY_STAFF' });
  const otp = await requestOtp(user);
  const res = await api('POST', '/auth/register-verify', { body: { ...user, otp } });
  assert.equal(res.status, 201);
  assert.equal(res.body.pendingApproval, true);
  assert.equal(res.body.token, undefined);

  const signIn = await api('POST', '/auth/login', { body: { email: user.email, password: PASSWORD } });
  assert.equal(signIn.status, 403);
});

test('codes are never returned outside local development', async () => {
  process.env.NODE_ENV = 'production';
  try {
    const res = await api('POST', '/auth/forgot-password', { body: { email: 'admin.portal@vit.ac.in' } });
    assert.equal(res.status, 200);
    assert.equal(res.body.devOtp, undefined);
    const unknown = await api('POST', '/auth/forgot-password', { body: { email: 'nobody@vit.ac.in' } });
    assert.deepEqual(unknown.body, res.body, 'response must not reveal which accounts exist');
  } finally {
    process.env.NODE_ENV = 'development';
  }
});

test('code guesses are limited per account', async () => {
  const guess = () => api('POST', '/auth/reset-password', {
    body: { email: `test.guess.${run}@vit.ac.in`, otp: '000000', new_password: PASSWORD }
  });
  for (let i = 0; i < 5; i++) assert.equal((await guess()).status, 400);
  assert.equal((await guess()).status, 429);
});

test('a token signed with another secret is refused', async () => {
  const forged = jwt.sign({ id: 5, role: 'ADMIN' }, 'vit_secret_fallback_2026');
  assert.equal((await api('GET', '/admin/users', { token: forged })).status, 401);
});

test('public pages never show contact details or the locker', async () => {
  const created = await api('POST', '/items', {
    token: state.finder.token,
    body: {
      title: `Test umbrella ${run}`, item_type: 'FOUND', category_id: 1, location_id: 1,
      description: 'Blue folding umbrella found on a bench.', event_date: '2026-01-05',
      storage_custody: 'SECURITY_OFFICE', custody_details: 'Locker 7', identifying_notes: 'Initials inside'
    }
  });
  assert.equal(created.status, 201, created.body.message);
  state.itemId = created.body.data.id;

  const search = await api('GET', `/items?keyword=${run}`);
  const detail = await api('GET', `/items/${state.itemId}`);
  assert.equal(search.body.data.length, 1);
  for (const text of [JSON.stringify(search.body), JSON.stringify(detail.body)]) {
    for (const secret of [state.finder.email, 'Locker 7', 'Initials inside']) {
      assert.ok(!text.includes(secret), `${secret} is public`);
    }
  }
});

test('contact is shared only after the claim is approved', async () => {
  state.sneha = await login('22bce2045@vitstudent.ac.in');
  const claim = await api('POST', '/claims', {
    token: state.sneha,
    body: { item_id: state.itemId, verification_message: 'It has my initials written inside the handle.' }
  });
  assert.equal(claim.status, 201, claim.body.message);
  const claimId = claim.body.data.claimId;

  let item = await api('GET', `/items/${state.itemId}`, { token: state.sneha });
  assert.equal(item.body.data.reporter_email, null);

  const respond = (token) => api('PATCH', `/claims/${claimId}/respond`, { token, body: { action: 'APPROVE' } });
  assert.equal((await respond(state.sneha)).status, 403, 'a claimant cannot approve their own claim');
  assert.equal((await respond(state.finder.token)).status, 200);
  assert.equal((await respond(state.finder.token)).status, 409, 'a claim is decided once');

  item = await api('GET', `/items/${state.itemId}`, { token: state.sneha });
  assert.equal(item.body.data.reporter_email, state.finder.email);
  assert.equal(item.body.data.custody_details, 'Locker 7');
});

test('security releases an item only to the approved claimant', async () => {
  const guard = await login('security.ramesh@vit.ac.in');
  const release = (token, claimant_vit_id) =>
    api('POST', `/security/items/${state.itemId}/handover`, { token, body: { claimant_vit_id } });

  assert.equal((await release(state.sneha, '22BCE2045')).status, 403);
  assert.equal((await release(guard, '21BCE1001')).status, 400);
  assert.equal((await release(guard, '22BCE2045')).status, 200);
  const item = await api('GET', `/items/${state.itemId}`);
  assert.equal(item.body.data.status, 'RECOVERED');
});

test('admin pages are closed to other roles', async () => {
  assert.equal((await api('GET', '/admin/metrics')).status, 401);
  assert.equal((await api('GET', '/admin/metrics', { token: state.sneha })).status, 403);
  const admin = await login('admin.portal@vit.ac.in');
  assert.equal((await api('GET', '/admin/metrics', { token: admin })).status, 200);
});
