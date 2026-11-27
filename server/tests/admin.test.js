import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import AdminAuditLog from '../src/models/AdminAuditLog.js';
import RefreshToken from '../src/models/RefreshToken.js';
import Scenario from '../src/models/Scenario.js';
import Simulation from '../src/models/Simulation.js';
import User from '../src/models/User.js';
import { generateAccessToken } from '../src/utils/token.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/asr_fingame_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) await mongoose.connect(TEST_MONGO_URI);
});

afterAll(async () => {
  await Promise.all([
    User.deleteMany({}),
    Scenario.deleteMany({}),
    Simulation.deleteMany({}),
    RefreshToken.deleteMany({}),
    AdminAuditLog.deleteMany({}),
  ]);
  await mongoose.connection.close();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Scenario.deleteMany({}),
    Simulation.deleteMany({}),
    RefreshToken.deleteMany({}),
    AdminAuditLog.deleteMany({}),
  ]);
});

const createUser = (role = 'student', status = 'active', overrides = {}) =>
  User.create({
    name: `${role} user`,
    email: `${role}-${Math.random()}@asr.edu`,
    username: `${role}_${Math.random().toString(36).slice(2, 12)}`,
    password: 'TestPassword123',
    role,
    status,
    ...overrides,
  });

const auth = (user) => ({ Authorization: `Bearer ${generateAccessToken(user)}` });

const createScenario = (overrides = {}) =>
  Scenario.create({
    scenarioId: `TEST_${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    title: { en: 'Test scenario', te: 'Test scenario' },
    description: { en: 'Test description', te: 'Test description' },
    category: 'education',
    options: [],
    status: 'draft',
    isPublished: false,
    ...overrides,
  });

describe('Phase 7: Administration API', () => {
  it('requires an authenticated administrator for every admin endpoint', async () => {
    const admin = await createUser('admin');
    const student = await createUser();
    const teacher = await createUser('teacher');
    const path = '/api/v1/admin/dashboard';

    expect((await request(app).get(path)).status).toBe(401);
    expect((await request(app).get(path).set(auth(student))).status).toBe(403);
    expect((await request(app).get('/api/v1/admin/scenarios').set(auth(teacher))).status).toBe(403);
    expect((await request(app).get(path).set(auth(admin))).status).toBe(200);
  });

  it('returns database-backed dashboard counts and paginated, filtered users without password hashes', async () => {
    const admin = await createUser('admin');
    await createUser('student', 'active', { name: 'Asha Student' });
    await createUser('teacher', 'suspended', { name: 'Ravi Teacher' });
    await createScenario({ status: 'published', isPublished: true });
    await Simulation.create({ user: admin._id });

    const dashboard = await request(app).get('/api/v1/admin/dashboard').set(auth(admin));
    expect(dashboard.body.data).toMatchObject({
      users: { total: 3, active: 2, suspended: 1 },
      scenarios: { total: 1, published: 1 },
      simulations: { total: 1 },
    });

    const users = await request(app)
      .get('/api/v1/admin/users?role=student&status=active&page=1&limit=1')
      .set(auth(admin));
    expect(users.status).toBe(200);
    expect(users.body.data.users).toHaveLength(1);
    expect(users.body.data.users[0].password).toBeUndefined();
    expect(users.body.data.pagination).toMatchObject({ total: 1, page: 1, limit: 1, totalPages: 1 });

    expect((await request(app).get('/api/v1/admin/users?role=owner').set(auth(admin))).status).toBe(400);
    expect((await request(app).get('/api/v1/admin/users?page=0').set(auth(admin))).status).toBe(400);
  });

  it('validates status changes and prevents self-lockout while preserving an active administrator', async () => {
    const admin = await createUser('admin');
    const user = await createUser();
    const secondAdmin = await createUser('admin');
    const route = (id) => `/api/v1/admin/users/${id}/status`;

    expect((await request(app).patch(route(user._id)).set(auth(admin)).send({ status: 'deleted' })).status).toBe(400);
    expect((await request(app).patch(route(admin._id)).set(auth(admin)).send({ status: 'suspended' })).status).toBe(400);
    const pending = await request(app)
      .patch(route(secondAdmin._id))
      .set(auth(admin))
      .send({ status: 'pending' });
    expect(pending.status).toBe(200);
    expect(
      (
        await request(app)
          .post('/api/v1/auth/login')
          .send({ identifier: secondAdmin.username, password: 'TestPassword123' })
      ).status
    ).toBe(403);
    expect(await User.countDocuments({ role: 'admin', status: 'active' })).toBe(1);
    expect((await request(app).patch(route('invalid')).set(auth(admin)).send({ status: 'active' })).status).toBe(400);

    await RefreshToken.create({
      token: 'revoked-after-admin-status-change',
      user: user._id,
      expiresAt: new Date(Date.now() + 60_000),
    });
    const suspended = await request(app).patch(route(user._id)).set(auth(admin)).send({ status: 'suspended' });
    expect(suspended.status).toBe(200);
    expect(suspended.body.data.user.status).toBe('suspended');
    expect(await AdminAuditLog.countDocuments({ action: 'user.status.updated', targetId: user._id })).toBe(1);
    expect(await RefreshToken.countDocuments({ user: user._id })).toBe(0);
    expect((await request(app).get('/api/v1/users/me').set(auth(user))).status).toBe(403);
  });

  it('blocks admin privilege assignment and unsafe role changes, while allowing student/teacher changes', async () => {
    const admin = await createUser('admin');
    const student = await createUser();
    const route = (id) => `/api/v1/admin/users/${id}/role`;

    expect((await request(app).patch(route(student._id)).set(auth(admin)).send({ role: 'owner' })).status).toBe(400);
    expect((await request(app).patch(route(student._id)).set(auth(admin)).send({ role: 'admin' })).status).toBe(403);
    expect((await request(app).patch(route(admin._id)).set(auth(admin)).send({ role: 'teacher' })).status).toBe(400);

    const changed = await request(app).patch(route(student._id)).set(auth(admin)).send({ role: 'teacher' });
    expect(changed.status).toBe(200);
    expect(changed.body.data.user.role).toBe('teacher');
    expect(await AdminAuditLog.countDocuments({ action: 'user.role.updated' })).toBe(1);
  });

  it('moderates scenarios consistently and audits the status change', async () => {
    const admin = await createUser('admin');
    const scenario = await createScenario();
    const path = `/api/v1/admin/scenarios/${scenario._id}/status`;

    expect((await request(app).patch(path).set(auth(admin)).send({ status: 'invalid' })).status).toBe(400);
    const response = await request(app).patch(path).set(auth(admin)).send({ status: 'published' });

    expect(response.status).toBe(200);
    expect(response.body.data.scenario).toMatchObject({ status: 'published', isPublished: true });
    expect(await AdminAuditLog.countDocuments({ action: 'scenario.status.updated' })).toBe(1);
    expect((await request(app).get('/api/v1/admin/scenarios?status=published').set(auth(admin))).body.data.scenarios)
      .toHaveLength(1);
  });

  it('exposes audit logs only to admins and validates audit filters', async () => {
    const admin = await createUser('admin');
    const student = await createUser();
    const target = await createUser();
    await request(app)
      .patch(`/api/v1/admin/users/${target._id}/status`)
      .set(auth(admin))
      .send({ status: 'suspended' });

    const response = await request(app).get('/api/v1/admin/audit-logs?targetType=user').set(auth(admin));
    expect(response.status).toBe(200);
    expect(response.body.data.logs).toHaveLength(1);
    expect(response.body.data.logs[0].changes).toMatchObject({ field: 'status', from: 'active', to: 'suspended' });
    expect((await request(app).get('/api/v1/admin/audit-logs').set(auth(student))).status).toBe(403);
    expect((await request(app).patch('/api/v1/admin/audit-logs').set(auth(admin)).send({})).status).toBe(404);
    expect((await request(app).get('/api/v1/admin/audit-logs?from=invalid').set(auth(admin))).status).toBe(400);
    expect((await request(app).get('/api/v1/admin/audit-logs?page=1&limit=101').set(auth(admin))).status).toBe(400);
  });
});
