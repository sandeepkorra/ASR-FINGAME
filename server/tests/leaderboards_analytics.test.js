import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Classroom from '../src/models/Classroom.js';
import Simulation from '../src/models/Simulation.js';
import SimulationEvent from '../src/models/SimulationEvent.js';
import Scenario from '../src/models/Scenario.js';
import Portfolio from '../src/models/Portfolio.js';
import SavingsGoal from '../src/models/SavingsGoal.js';
import Achievement from '../src/models/Achievement.js';
import UserAchievement from '../src/models/UserAchievement.js';
import PointTransaction from '../src/models/PointTransaction.js';
import RefreshToken from '../src/models/RefreshToken.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/asr_fingame_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGO_URI);
  }
});

afterAll(async () => {
  await User.deleteMany({});
  await Classroom.deleteMany({});
  await Simulation.deleteMany({});
  await SimulationEvent.deleteMany({});
  await Scenario.deleteMany({});
  await Portfolio.deleteMany({});
  await SavingsGoal.deleteMany({});
  await Achievement.deleteMany({});
  await UserAchievement.deleteMany({});
  await PointTransaction.deleteMany({});
  await RefreshToken.deleteMany({});
  await mongoose.connection.close();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Classroom.deleteMany({});
  await Simulation.deleteMany({});
  await SimulationEvent.deleteMany({});
  await Scenario.deleteMany({});
  await Portfolio.deleteMany({});
  await SavingsGoal.deleteMany({});
  await Achievement.deleteMany({});
  await UserAchievement.deleteMany({});
  await PointTransaction.deleteMany({});
  await RefreshToken.deleteMany({});
});

describe('Phase 5: Leaderboards, Achievements and Analytics Suite (10 APIs)', () => {
  let teacherToken;
  let otherTeacherToken;
  let student1Token;
  let student2Token;
  let student1User;
  let student2User;
  let teacherUser;
  let classroomId;

  beforeEach(async () => {
    // 1. Teacher
    const tRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Rajeswari Teacher',
      email: 'rajeswari.teacher@asr.edu',
      username: 'rajeswari_teacher',
      password: 'Password@123',
      role: 'teacher',
      schoolOrCollege: 'Paderu High School, ASR District',
    });
    teacherToken = tRes.body.data.accessToken;
    teacherUser = tRes.body.data.user;

    // 2. Other Teacher
    const otRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Nagesh Teacher',
      email: 'nagesh.teacher@asr.edu',
      username: 'nagesh_teacher',
      password: 'Password@123',
      role: 'teacher',
      schoolOrCollege: 'Chintapalli Junior College, ASR District',
    });
    otherTeacherToken = otRes.body.data.accessToken;

    // 3. Student 1 (High performer: 150 points, ₹6,000 cash)
    const s1Res = await request(app).post('/api/v1/auth/register').send({
      name: 'Suresh Korra',
      email: 'suresh.korra@asr.edu',
      username: 'suresh_asr',
      password: 'Password@123',
      role: 'student',
      schoolOrCollege: 'Paderu High School, ASR District',
    });
    student1Token = s1Res.body.data.accessToken;
    student1User = s1Res.body.data.user;
    await User.findByIdAndUpdate(student1User._id, { points: 150, virtualCash: 6000 });

    // 4. Student 2 (Moderate performer: 80 points, ₹4,500 cash)
    const s2Res = await request(app).post('/api/v1/auth/register').send({
      name: 'Lakshmi Gammela',
      email: 'lakshmi.gammela@asr.edu',
      username: 'lakshmi_asr',
      password: 'Password@123',
      role: 'student',
      schoolOrCollege: 'Paderu High School, ASR District',
    });
    student2Token = s2Res.body.data.accessToken;
    student2User = s2Res.body.data.user;
    await User.findByIdAndUpdate(student2User._id, { points: 80, virtualCash: 4500 });

    // 5. Create Classroom with Student 1 enrolled
    const cRes = await request(app)
      .post('/api/v1/classrooms')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ name: 'Class 10A Analytics Cohort' });
    classroomId = cRes.body.data.classroom._id;

    await request(app)
      .post(`/api/v1/classrooms/${classroomId}/join`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ joinCode: cRes.body.data.classroom.joinCode });
  });

  // =========================================================================
  // Module 7: Leaderboards & Achievements (5 APIs)
  // =========================================================================

  describe('Module 7: Leaderboards & Achievements (5 APIs)', () => {
    it('1. GET /api/v1/leaderboards/global — Global rankings with deterministic sorting and privacy protection', async () => {
      const res = await request(app)
        .get('/api/v1/leaderboards/global?page=1&limit=10')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.total).toBe(2);
      expect(res.body.data.leaderboard).toHaveLength(2);

      // Rank 1: Suresh (150 pts), Rank 2: Lakshmi (80 pts)
      expect(res.body.data.leaderboard[0].username).toBe('suresh_asr');
      expect(res.body.data.leaderboard[0].rank).toBe(1);
      expect(res.body.data.leaderboard[0].points).toBe(150);
      expect(res.body.data.leaderboard[1].username).toBe('lakshmi_asr');
      expect(res.body.data.leaderboard[1].rank).toBe(2);

      // Privacy check: email and password must NEVER appear in leaderboard
      expect(res.body.data.leaderboard[0].email).toBeUndefined();
      expect(res.body.data.leaderboard[0].password).toBeUndefined();
    });

    it('2. GET /api/v1/leaderboards/global — Empty data behavior', async () => {
      await User.deleteMany({ role: 'student' });

      const res = await request(app)
        .get('/api/v1/leaderboards/global')
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.total).toBe(0);
      expect(res.body.data.leaderboard).toEqual([]);
    });

    it('3. GET /api/v1/leaderboards/classroom/:id — Classroom rankings for permitted members', async () => {
      const res = await request(app)
        .get(`/api/v1/leaderboards/classroom/${classroomId}`)
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.rankCount).toBe(1);
      expect(res.body.data.leaderboard[0].username).toBe('suresh_asr');
    });

    it('4. GET /api/v1/leaderboards/classroom/:id — Forbids non-member student from accessing', async () => {
      // Student 2 is not enrolled in this classroom
      const res = await request(app)
        .get(`/api/v1/leaderboards/classroom/${classroomId}`)
        .set('Authorization', `Bearer ${student2Token}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/forbidden/i);
    });

    it('5. GET /api/v1/achievements — Returns system badges catalog', async () => {
      const res = await request(app)
        .get('/api/v1/achievements')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.count).toBeGreaterThanOrEqual(5);
      const badges = res.body.data.achievements.map((a) => a.achievementId);
      expect(badges).toContain('CENTURY_CLUB');
      expect(badges).toContain('SAVINGS_STARTER');
    });

    it('6. GET /api/v1/users/me/achievements — Evaluates and unlocks badges with duplicate prevention', async () => {
      // Student 1 has 150 points, so CENTURY_CLUB should automatically unlock
      const res1 = await request(app)
        .get('/api/v1/users/me/achievements')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res1.status).toBe(200);
      expect(res1.body.success).toBe(true);
      const unlockedIds = res1.body.data.achievements.map((a) => a.achievementId);
      expect(unlockedIds).toContain('CENTURY_CLUB');

      const countFirstCall = res1.body.data.count;

      // Second call must NOT duplicate awards or award extra points
      const res2 = await request(app)
        .get('/api/v1/users/me/achievements')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res2.status).toBe(200);
      expect(res2.body.data.count).toBe(countFirstCall);
    });

    it('7. GET /api/v1/users/me/points — Returns points balance and immutable transaction ledger', async () => {
      // Award achievement to populate point ledger
      await request(app)
        .get('/api/v1/users/me/achievements')
        .set('Authorization', `Bearer ${student1Token}`);

      const res = await request(app)
        .get('/api/v1/users/me/points')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.currentBalance).toBeGreaterThanOrEqual(150);
      expect(res.body.data.history).toBeDefined();
    });
  });

  // =========================================================================
  // Module 8: Decision History & Analytics (5 APIs)
  // =========================================================================

  describe('Module 8: Decision History & Analytics (5 APIs)', () => {
    beforeEach(async () => {
      // Seed simulation data for Student 1
      const sim = await Simulation.create({
        user: student1User._id,
        currentMonth: 2,
        maxMonths: 12,
        virtualCash: 6000,
        monthlyStipend: 3000,
        status: 'running',
        totalIncome: 6000,
        totalExpenses: 2000,
        totalSavings: 4000,
        monthlyRecords: [
          {
            month: 1,
            openingBalance: 5000,
            income: 3000,
            expenses: 1000,
            savings: 2000,
            savingsRate: 67,
            closingBalance: 5000,
          },
        ],
      });

      // Seed scenario dilemma decision
      const scenario = await Scenario.create({
        scenarioId: 'TEST_DECISION_SCENARIO',
        title: { en: 'Test Decision', te: 'పరీక్ష నిర్ణయం' },
        description: { en: 'Test Description', te: 'పరీక్ష వివరణ' },
        category: 'emergency',
        options: [
          {
            optionId: 'OPT_A',
            title: { en: 'A', te: 'A' },
            consequence: { en: 'Safe', te: 'సురక్షితం' },
            financialImpact: -400,
            knowledgePoints: 50,
            isOptimalChoice: true,
            learningReview: { en: 'Great choice', te: 'మంచి నిర్ణయం' },
          },
        ],
      });

      await SimulationEvent.create({
        simulation: sim._id,
        user: student1User._id,
        scenario: scenario._id,
        scenarioId: scenario.scenarioId,
        month: 1,
        status: 'decided',
        chosenOptionId: 'OPT_A',
        financialImpact: -400,
        knowledgePointsAwarded: 50,
        learningReview: { en: 'Great choice', te: 'మంచి నిర్ణయం' },
      });
    });

    it('8. GET /api/v1/analytics/me/overview — Comprehensive personal financial metrics', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/me/overview')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.virtualCash).toBe(6000);
      expect(res.body.data.simulation.currentMonth).toBe(2);
      expect(res.body.data.simulation.averageSavingsRate).toBe(67);
      expect(res.body.data.resolvedDilemmasCount).toBe(1);
    });

    it('9. GET /api/v1/analytics/me/decisions — Record of decisions, impact & Decision Quality Score', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/me/decisions')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalDecisions).toBe(1);
      expect(res.body.data.optimalChoicesCount).toBe(1);
      expect(res.body.data.decisionQualityScore).toBe(100);
      expect(res.body.data.netFinancialImpact).toBe(-400);
      expect(res.body.data.totalPointsAwarded).toBe(50);
      expect(res.body.data.decisions).toHaveLength(1);
      expect(res.body.data.decisions[0].chosenOptionId).toBe('OPT_A');
    });

    it('10. GET /api/v1/analytics/me/financial-health — Scorecard (0-100) and bilingual advice', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/me/financial-health')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.financialHealthScore).toBeGreaterThanOrEqual(70);
      expect(res.body.data.rating).toBe('Excellent');
      expect(res.body.data.components.savingsRate).toBe(67);
      expect(res.body.data.components.emergencyFundRatio).toBeGreaterThanOrEqual(3.0);
      expect(res.body.data.recommendations.en).toBeDefined();
      expect(res.body.data.recommendations.te).toBeDefined();
    });

    it('awards the decision achievement using the persisted decided-event status', async () => {
      const res = await request(app)
        .get('/api/v1/users/me/achievements')
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.achievements.map((achievement) => achievement.achievementId)).toContain('DECISION_MAKER');
    });

    it('11. GET /api/v1/analytics/classrooms/:id — Teacher owner retrieves cohort literacy metrics', async () => {
      const res = await request(app)
        .get(`/api/v1/analytics/classrooms/${classroomId}`)
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalStudents).toBe(1);
      expect(res.body.data.averages.virtualCash).toBe(6000);
      expect(res.body.data.vulnerabilityAlerts).toBeDefined();
    });

    it('12. GET /api/v1/analytics/classrooms/:id — Forbids student from accessing classroom analytics', async () => {
      const res = await request(app)
        .get(`/api/v1/analytics/classrooms/${classroomId}`)
        .set('Authorization', `Bearer ${student1Token}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/forbidden/i);
    });

    it('13. GET /api/v1/analytics/classrooms/:id — Forbids non-owner teacher from accessing analytics', async () => {
      const res = await request(app)
        .get(`/api/v1/analytics/classrooms/${classroomId}`)
        .set('Authorization', `Bearer ${otherTeacherToken}`);

      expect(res.status).toBe(403);
    });

    it('14. GET /api/v1/analytics/classrooms/:id/report — Teacher generates exportable progress report', async () => {
      const res = await request(app)
        .get(`/api/v1/analytics/classrooms/${classroomId}/report`)
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.reportMetadata.totalEnrolledStudents).toBe(1);
      expect(res.body.data.studentReports).toHaveLength(1);
      expect(res.body.data.studentReports[0].name).toBe('Suresh Korra');
      expect(res.body.data.studentReports[0].riskStatus).toBe('Stable');
      expect(res.body.data.pedagogicalSummary).toBeDefined();
    });
  });
});
