import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import RefreshToken from '../src/models/RefreshToken.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/asr_fingame_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGO_URI);
  }
});

afterAll(async () => {
  await User.deleteMany({});
  await RefreshToken.deleteMany({});
  await mongoose.connection.close();
});

beforeEach(async () => {
  await User.deleteMany({});
  await RefreshToken.deleteMany({});
});

describe('Phase 1: Authentication & User Profiles API Suite', () => {
  // Test Data Fixtures
  const validStudent = {
    name: 'Sandeep Korra',
    email: 'sandeep.korra@asr.edu',
    username: 'sandeep_asr',
    password: 'SecurePass@2026',
    role: 'student',
    schoolOrCollege: 'Paderu High School, ASR District',
    preferredLanguage: 'te',
  };

  const validTeacher = {
    name: 'Lakshmi Devi',
    email: 'lakshmi.teacher@asr.edu',
    username: 'lakshmi_teacher',
    password: 'TeacherPass@2026',
    role: 'teacher',
    schoolOrCollege: 'Araku Valley Model School',
    preferredLanguage: 'te',
  };

  describe('1. POST /api/v1/auth/register', () => {
    it('should successfully register a student with ₹5,000 virtual starting cash and tokens', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(validStudent);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.user.name).toBe(validStudent.name);
      expect(res.body.data.user.email).toBe(validStudent.email);
      expect(res.body.data.user.role).toBe('student');
      expect(res.body.data.user.virtualCash).toBe(5000);
      expect(res.body.data.user.points).toBe(0);
      expect(res.body.data.user.avatarTheme).toBe('forest');
      expect(res.body.data.user.password).toBeUndefined(); // Password hash must NEVER be exposed
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();

      // Verify token persisted in DB
      const tokenDoc = await RefreshToken.findOne({ token: res.body.data.refreshToken });
      expect(tokenDoc).toBeTruthy();
    });

    it('should successfully register a teacher account', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(validTeacher);

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('teacher');
    });

    it('should reject registration if required fields are missing', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ email: 'incomplete@asr.edu' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/required/i);
    });

    it('should reject passwords shorter than 6 characters', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...validStudent, password: '123' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/6 characters/i);
    });

    it('should strictly PREVENT public self-registration with admin role (Privilege Escalation)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...validStudent, username: 'hacker_admin', email: 'hacker@asr.edu', role: 'admin' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/admin/i);
    });

    it('should reject duplicate email registration', async () => {
      await request(app).post('/api/v1/auth/register').send(validStudent);

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...validStudent, username: 'another_user' });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/email already exists/i);
    });

    it('should reject duplicate username registration', async () => {
      await request(app).post('/api/v1/auth/register').send(validStudent);

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...validStudent, email: 'another_email@asr.edu' });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/username already exists/i);
    });
  });

  describe('2. POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/v1/auth/register').send(validStudent);
    });

    it('should successfully log in with email and correct password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validStudent.email, password: validStudent.password });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(validStudent.email);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('should successfully log in using username identifier', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: validStudent.username, password: validStudent.password });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.username).toBe(validStudent.username);
    });

    it('should reject login with wrong password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validStudent.email, password: 'WrongPassword@123' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/invalid/i);
    });

    it('should reject login for non-existent user', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'ghost@asr.edu', password: 'AnyPassword@123' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should prevent suspended accounts from logging in', async () => {
      await User.updateOne({ email: validStudent.email }, { status: 'suspended' });

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validStudent.email, password: validStudent.password });

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/suspended/i);
    });
  });

  describe('3. POST /api/v1/auth/refresh and POST /api/v1/auth/logout', () => {
    let refreshToken;

    beforeEach(async () => {
      const reg = await request(app).post('/api/v1/auth/register').send(validStudent);
      refreshToken = reg.body.data.refreshToken;
    });

    it('should issue a new access token when provided a valid refresh token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('should reject refreshing when no token is provided', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/required/i);
    });

    it('should reject an invalid or tampered refresh token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid.tampered.token.here' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should log out and invalidate the refresh token from MongoDB', async () => {
      // Logout
      const logoutRes = await request(app)
        .post('/api/v1/auth/logout')
        .send({ refreshToken });

      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.message).toMatch(/logged out/i);

      // Verify token deleted from database
      const foundToken = await RefreshToken.findOne({ token: refreshToken });
      expect(foundToken).toBeNull();

      // Trying to refresh after logout must fail
      const reuseRes = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken });

      expect(reuseRes.status).toBe(401);
      expect(reuseRes.body.message).toMatch(/revoked|unrecognized/i);
    });
  });

  describe('4. User Profile APIs: GET /api/v1/users/me & PATCH /api/v1/users/me', () => {
    let accessToken;
    let registeredUser;

    beforeEach(async () => {
      const reg = await request(app).post('/api/v1/auth/register').send(validStudent);
      accessToken = reg.body.data.accessToken;
      registeredUser = reg.body.data.user;
    });

    it('should fetch the profile of the authenticated student', async () => {
      const res = await request(app)
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(validStudent.email);
      expect(res.body.data.user.virtualCash).toBe(5000);
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('should reject unauthenticated request without token', async () => {
      const res = await request(app).get('/api/v1/users/me');

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/no token provided/i);
    });

    it('should update permitted profile fields (name, schoolOrCollege, preferredLanguage, bio)', async () => {
      const res = await request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Sandeep Korra (Updated)',
          schoolOrCollege: 'Chintapalli Tribal Welfare College',
          preferredLanguage: 'en',
          bio: 'Passionate about smart budgeting and tribal community progress.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.name).toBe('Sandeep Korra (Updated)');
      expect(res.body.data.user.schoolOrCollege).toBe('Chintapalli Tribal Welfare College');
      expect(res.body.data.user.preferredLanguage).toBe('en');
      expect(res.body.data.user.bio).toBe('Passionate about smart budgeting and tribal community progress.');
    });

    it('should update the generated profile avatar theme', async () => {
      const res = await request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ avatarTheme: 'river' });

      expect(res.status).toBe(200);
      expect(res.body.data.user.avatarTheme).toBe('river');
    });

    it('should reject unsupported generated profile avatar themes', async () => {
      const res = await request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ avatarTheme: 'custom-image-url' });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/avatar theme/i);
    });

    it('should strictly PREVENT unauthorized role modification via PATCH /users/me', async () => {
      const res = await request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ role: 'admin' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/protected field 'role'/i);
    });

    it('should strictly PREVENT balance or point tampering via PATCH /users/me', async () => {
      const res = await request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ virtualCash: 9999999, points: 50000 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/protected field/i);
    });
  });
});
