import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Simulation from '../src/models/Simulation.js';
import FinancialTransaction from '../src/models/FinancialTransaction.js';
import RefreshToken from '../src/models/RefreshToken.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/asr_fingame_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGO_URI);
  }
});

afterAll(async () => {
  await User.deleteMany({});
  await Simulation.deleteMany({});
  await FinancialTransaction.deleteMany({});
  await RefreshToken.deleteMany({});
  await mongoose.connection.close();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Simulation.deleteMany({});
  await FinancialTransaction.deleteMany({});
  await RefreshToken.deleteMany({});
});

describe('Phase 2: Virtual Economy & Monthly Budget API Suite', () => {
  let studentToken;
  let otherStudentToken;
  let studentUser;
  let otherStudentUser;

  beforeEach(async () => {
    // 1. Register main student
    const res1 = await request(app).post('/api/v1/auth/register').send({
      name: 'Raju ITDA Student',
      email: 'raju@asr.edu',
      username: 'raju_paderu',
      password: 'Password@123',
      role: 'student',
      schoolOrCollege: 'ITDA Boys High School, Paderu',
    });
    studentToken = res1.body.data.accessToken;
    studentUser = res1.body.data.user;

    // 2. Register secondary student (for ownership & authorization tests)
    const res2 = await request(app).post('/api/v1/auth/register').send({
      name: 'Vimala Student',
      email: 'vimala@asr.edu',
      username: 'vimala_araku',
      password: 'Password@123',
      role: 'student',
      schoolOrCollege: 'Govt Junior College, Araku',
    });
    otherStudentToken = res2.body.data.accessToken;
    otherStudentUser = res2.body.data.user;
  });

  describe('1. POST /api/v1/simulations', () => {
    it('should create a simulation with ₹5,000 starting cash and Month 1 in draft status', async () => {
      const res = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ title: "Raju's 1-Year Financial Challenge", maxMonths: 12 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.simulation).toBeDefined();
      expect(res.body.data.simulation.virtualCash).toBe(5000);
      expect(res.body.data.simulation.currentMonth).toBe(1);
      expect(res.body.data.simulation.status).toBe('draft');
      expect(res.body.data.simulation.baseMonthlyIncome).toBe(3000);
      expect(res.body.data.simulation.budget.food).toBe(1000);
    });

    it('should reject unauthenticated request', async () => {
      const res = await request(app).post('/api/v1/simulations').send({});
      expect(res.status).toBe(401);
    });
  });

  describe('2. GET /api/v1/simulations/:id', () => {
    it('should allow owner to fetch their simulation details', async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      const simId = createRes.body.data.simulation._id;

      const res = await request(app)
        .get(`/api/v1/simulations/${simId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.simulation._id).toBe(simId);
      expect(res.body.data.simulation.virtualCash).toBe(5000);
    });

    it('should forbid another student from viewing someone else simulation (Ownership Check)', async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      const simId = createRes.body.data.simulation._id;

      const res = await request(app)
        .get(`/api/v1/simulations/${simId}`)
        .set('Authorization', `Bearer ${otherStudentToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/forbidden/i);
    });

    it('should return 404 for non-existent simulation ID', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/v1/simulations/${fakeId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('3. POST /api/v1/simulations/:id/start', () => {
    it('should start simulation, transition to running, and deposit month 1 stipend (₹3,000)', async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      const simId = createRes.body.data.simulation._id;

      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.simulation.status).toBe('running');
      // ₹5,000 starting cash + ₹3,000 stipend = ₹8,000
      expect(res.body.data.simulation.virtualCash).toBe(8000);

      // Verify transaction recorded
      const tx = await FinancialTransaction.findOne({ simulation: simId, category: 'stipend' });
      expect(tx).toBeTruthy();
      expect(tx.amount).toBe(3000);
    });

    it('should reject start from unauthorized student', async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      const simId = createRes.body.data.simulation._id;

      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/start`)
        .set('Authorization', `Bearer ${otherStudentToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('4. POST /api/v1/simulations/:id/income', () => {
    let simId;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      simId = createRes.body.data.simulation._id;
      await request(app).post(`/api/v1/simulations/${simId}/start`).set('Authorization', `Bearer ${studentToken}`);
    });

    it('should record valid scholarship income and increment balance', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/income`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          amount: 1500,
          category: 'scholarship',
          description: 'ITDA Tribal Merit Scholarship',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      // Previous ₹8,000 + ₹1,500 = ₹9,500
      expect(res.body.data.virtualCash).toBe(9500);
      expect(res.body.data.transaction.category).toBe('scholarship');
    });

    it('should reject non-positive income amount', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/income`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ amount: -500, category: 'scholarship' });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/greater than zero/i);
    });

    it('should reject invalid income category', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/income`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ amount: 500, category: 'gambling_lottery' });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/invalid income category/i);
    });
  });

  describe('5. POST /api/v1/simulations/:id/expenses', () => {
    let simId;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      simId = createRes.body.data.simulation._id;
      await request(app).post(`/api/v1/simulations/${simId}/start`).set('Authorization', `Bearer ${studentToken}`);
    });

    it('should record valid expense and decrement virtual cash', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/expenses`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          amount: 600,
          category: 'food',
          description: 'Hostel mess and groceries',
          isEssential: true,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      // ₹8,000 - ₹600 = ₹7,400
      expect(res.body.data.virtualCash).toBe(7400);
      expect(res.body.data.transaction.category).toBe('food');
    });

    it('should PREVENT negative balances: reject expense exceeding virtual balance', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/expenses`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          amount: 50000, // Raju only has ₹8,000
          category: 'entertainment',
          description: 'Luxury smartphone purchase',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('INSUFFICIENT_VIRTUAL_FUNDS');
      expect(res.body.message).toMatch(/insufficient virtual cash/i);
    });

    it('should include warning if expense exceeds planned category budget', async () => {
      // Default food budget is ₹1,000. Let's record ₹1,200.
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/expenses`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          amount: 1200,
          category: 'food',
          description: 'Dining out at Araku valley resort',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.budgetAlert).toBeTruthy();
      expect(res.body.data.budgetAlert).toMatch(/exceeds your planned budget/i);
    });

    it('should reject invalid expense category', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/expenses`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ amount: 100, category: 'crypto_speculation' });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/invalid expense category/i);
    });
  });

  describe('6. POST /api/v1/simulations/:id/budget', () => {
    let simId;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      simId = createRes.body.data.simulation._id;
    });

    it('should update category budget limits', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/budget`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          food: 1200,
          educationSupplies: 600,
          transport: 400,
          personalCare: 300,
          entertainment: 200,
          savings: 600,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.budget.food).toBe(1200);
      expect(res.body.data.budget.educationSupplies).toBe(600);
    });

    it('should reject negative budget amounts', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/budget`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ food: -200 });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/non-negative/i);
    });
  });

  describe('7. POST /api/v1/simulations/:id/advance-month', () => {
    let simId;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ maxMonths: 3 });
      simId = createRes.body.data.simulation._id;
      await request(app).post(`/api/v1/simulations/${simId}/start`).set('Authorization', `Bearer ${studentToken}`);

      // Add ₹500 expense in Month 1
      await request(app)
        .post(`/api/v1/simulations/${simId}/expenses`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ amount: 500, category: 'food' });
    });

    it('should advance from Month 1 to Month 2, record monthly snapshot, award XP, and deposit Month 2 stipend', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simId}/advance-month`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.advancedFromMonth).toBe(1);
      expect(res.body.data.currentMonth).toBe(2);

      // Verify Month 1 snapshot calculations:
      // Month 1 Income: ₹3,000 (stipend)
      // Month 1 Expenses: ₹500 (food)
      // Month 1 Savings: ₹2,500
      // Savings Rate: (2500 / 3000) * 100 = 83.33%
      const summary = res.body.data.monthlySummary;
      expect(summary.income).toBe(3000);
      expect(summary.expenses).toBe(500);
      expect(summary.savings).toBe(2500);
      expect(summary.savingsRate).toBeCloseTo(83.33, 1);
      expect(summary.pointsAwarded).toBe(100); // 50 base + 50 bonus for savings rate >= 20%

      // Verify User points updated in DB
      const user = await User.findById(studentUser._id);
      expect(user.points).toBe(100);

      // Verify simulation state in DB
      const sim = await Simulation.findById(simId);
      expect(sim.currentMonth).toBe(2);
      expect(sim.monthlyRecords.length).toBe(1);
      expect(sim.monthlyRecords[0].month).toBe(1);
    });

    it('should complete simulation when maxMonths is reached on final advance', async () => {
      // Advance Month 1 -> 2
      await request(app).post(`/api/v1/simulations/${simId}/advance-month`).set('Authorization', `Bearer ${studentToken}`);

      // Advance Month 2 -> 3
      await request(app).post(`/api/v1/simulations/${simId}/advance-month`).set('Authorization', `Bearer ${studentToken}`);

      // Advance Month 3 (final month because maxMonths is 3)
      const finalRes = await request(app)
        .post(`/api/v1/simulations/${simId}/advance-month`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(finalRes.status).toBe(200);
      expect(finalRes.body.data.isCompleted).toBe(true);
      expect(finalRes.body.data.simulation.status).toBe('completed');
    });

    it('should reject advancing a draft simulation', async () => {
      const draftRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      const draftId = draftRes.body.data.simulation._id;

      const res = await request(app)
        .post(`/api/v1/simulations/${draftId}/advance-month`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/must be 'running'/i);
    });
  });

  describe('8. GET /api/v1/simulations/:id/summary', () => {
    let simId;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/v1/simulations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({});
      simId = createRes.body.data.simulation._id;
      await request(app).post(`/api/v1/simulations/${simId}/start`).set('Authorization', `Bearer ${studentToken}`);

      // Record ₹400 on food (essential) and ₹200 on entertainment (discretionary)
      await request(app)
        .post(`/api/v1/simulations/${simId}/expenses`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ amount: 400, category: 'food', isEssential: true });

      await request(app)
        .post(`/api/v1/simulations/${simId}/expenses`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ amount: 200, category: 'entertainment', isEssential: false });
    });

    it('should return complete financial scorecard, budget progress, and health score', async () => {
      const res = await request(app)
        .get(`/api/v1/simulations/${simId}/summary`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const data = res.body.data;
      expect(data.currentMonth).toBe(1);
      expect(data.currentMonthMetrics.income).toBe(3000);
      expect(data.currentMonthMetrics.expenses).toBe(600);
      expect(data.currentMonthMetrics.netSavings).toBe(2400);
      expect(data.currentMonthMetrics.savingsRate).toBe(80);

      // Verify category budget metrics
      expect(data.categorySpending.food.spent).toBe(400);
      expect(data.categorySpending.food.limit).toBe(1000);
      expect(data.categorySpending.food.remaining).toBe(600);
      expect(data.categorySpending.food.percentUsed).toBe(40);

      // Verify financial health score (0-100)
      expect(data.financialHealth.score).toBeGreaterThanOrEqual(70);
      expect(data.financialHealth.isEmergencyTargetMet).toBe(true); // Cash > ₹2,000 target
    });

    it('should forbid non-owner from accessing summary', async () => {
      const res = await request(app)
        .get(`/api/v1/simulations/${simId}/summary`)
        .set('Authorization', `Bearer ${otherStudentToken}`);

      expect(res.status).toBe(403);
    });
  });
});
