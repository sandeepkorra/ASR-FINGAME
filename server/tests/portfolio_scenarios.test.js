import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Simulation from '../src/models/Simulation.js';
import Portfolio from '../src/models/Portfolio.js';
import Trade from '../src/models/Trade.js';
import SavingsGoal from '../src/models/SavingsGoal.js';
import Scenario from '../src/models/Scenario.js';
import SimulationEvent from '../src/models/SimulationEvent.js';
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
  await Portfolio.deleteMany({});
  await Trade.deleteMany({});
  await SavingsGoal.deleteMany({});
  await Scenario.deleteMany({});
  await SimulationEvent.deleteMany({});
  await RefreshToken.deleteMany({});
  await mongoose.connection.close();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Simulation.deleteMany({});
  await Portfolio.deleteMany({});
  await Trade.deleteMany({});
  await SavingsGoal.deleteMany({});
  await Scenario.deleteMany({});
  await SimulationEvent.deleteMany({});
  await RefreshToken.deleteMany({});
});

describe('Phase 3: Portfolio, Savings Goals, Events and Scenarios API Suite', () => {
  let studentToken;
  let otherStudentToken;
  let studentUser;
  let otherStudentUser;
  let simulationId;

  beforeEach(async () => {
    // 1. Register main student
    const res1 = await request(app).post('/api/v1/auth/register').send({
      name: 'Raju ITDA Student',
      email: 'raju.phase3@asr.edu',
      username: 'raju_phase3',
      password: 'Password@123',
      role: 'student',
    });
    studentToken = res1.body.data.accessToken;
    studentUser = res1.body.data.user;

    // 2. Register other student
    const res2 = await request(app).post('/api/v1/auth/register').send({
      name: 'Vimala Student',
      email: 'vimala.phase3@asr.edu',
      username: 'vimala_phase3',
      password: 'Password@123',
      role: 'student',
    });
    otherStudentToken = res2.body.data.accessToken;
    otherStudentUser = res2.body.data.user;

    // 3. Create and start a simulation for Raju (starts with ₹5,000 + ₹3,000 = ₹8,000)
    const simRes = await request(app)
      .post('/api/v1/simulations')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: "Raju's Investment Journey" });
    simulationId = simRes.body.data.simulation._id;
    await request(app).post(`/api/v1/simulations/${simulationId}/start`).set('Authorization', `Bearer ${studentToken}`);
  });

  describe('Part A: Portfolio & Savings Goals Endpoints', () => {
    it('1. GET /api/v1/portfolios/me - should get or auto-initialize student portfolio', async () => {
      const res = await request(app)
        .get('/api/v1/portfolios/me')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.portfolio).toBeDefined();
      expect(res.body.data.availableCatalogAssets.length).toBeGreaterThanOrEqual(4);
    });

    it('2. POST /api/v1/portfolios/:id/assets - should add simulated asset to portfolio', async () => {
      const pRes = await request(app).get('/api/v1/portfolios/me').set('Authorization', `Bearer ${studentToken}`);
      const portfolioId = pRes.body.data.portfolio._id;

      const res = await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/assets`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          assetSymbol: 'FD_SECURE',
          assetName: 'Fixed Deposit (Bank / Post Office)',
          assetType: 'fixed_deposit',
          currentMarketPrice: 100,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.portfolio.holdings.length).toBe(1);
    });

    it('3. POST /api/v1/portfolios/:id/trades - BUY trade should debit cash and update holding', async () => {
      const pRes = await request(app).get('/api/v1/portfolios/me').set('Authorization', `Bearer ${studentToken}`);
      const portfolioId = pRes.body.data.portfolio._id;

      // Buy 10 units of FD_SECURE at ₹100 = ₹1,000
      const res = await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/trades`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          assetSymbol: 'FD_SECURE',
          tradeType: 'BUY',
          quantity: 10,
          pricePerUnit: 100,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.trade.totalAmount).toBe(1000);
      expect(res.body.data.trade.tradeType).toBe('BUY');

      // Raju had ₹8,000 - ₹1,000 = ₹7,000
      expect(res.body.data.remainingVirtualCash).toBe(7000);

      // Verify holding updated
      const updatedP = res.body.data.portfolio;
      const holding = updatedP.holdings.find((h) => h.assetSymbol === 'FD_SECURE');
      expect(holding.quantity).toBe(10);
      expect(holding.currentValuation).toBe(1000);
    });

    it('3. POST /api/v1/portfolios/:id/trades - SELL trade should credit cash and record realized P&L', async () => {
      const pRes = await request(app).get('/api/v1/portfolios/me').set('Authorization', `Bearer ${studentToken}`);
      const portfolioId = pRes.body.data.portfolio._id;

      // First BUY 10 units at ₹100
      await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/trades`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ assetSymbol: 'FD_SECURE', tradeType: 'BUY', quantity: 10, pricePerUnit: 100 });

      // Then SELL 4 units at ₹105 (earned ₹20 profit)
      const sellRes = await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/trades`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ assetSymbol: 'FD_SECURE', tradeType: 'SELL', quantity: 4, pricePerUnit: 105 });

      expect(sellRes.status).toBe(201);
      expect(sellRes.body.data.trade.tradeType).toBe('SELL');
      expect(sellRes.body.data.trade.totalAmount).toBe(420); // 4 * 105
      expect(sellRes.body.data.trade.realizedProfitLoss).toBe(20); // (105 - 100) * 4
    });

    it('3. POST /api/v1/portfolios/:id/trades - should reject BUY when cash is insufficient', async () => {
      const pRes = await request(app).get('/api/v1/portfolios/me').set('Authorization', `Bearer ${studentToken}`);
      const portfolioId = pRes.body.data.portfolio._id;

      const res = await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/trades`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          assetSymbol: 'NIFTY_INDEX',
          tradeType: 'BUY',
          quantity: 1000, // Cost = ₹250,000, Raju only has ₹8,000
          pricePerUnit: 250,
        });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe('INSUFFICIENT_VIRTUAL_FUNDS');
    });

    it('3. POST /api/v1/portfolios/:id/trades - should reject selling more than owned', async () => {
      const pRes = await request(app).get('/api/v1/portfolios/me').set('Authorization', `Bearer ${studentToken}`);
      const portfolioId = pRes.body.data.portfolio._id;

      const res = await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/trades`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          assetSymbol: 'FD_SECURE',
          tradeType: 'SELL',
          quantity: 50, // Raju owns 0 units
          pricePerUnit: 100,
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/cannot sell/i);
    });

    it('4. GET /api/v1/portfolios/:id/history - should retrieve chronological trade history', async () => {
      const pRes = await request(app).get('/api/v1/portfolios/me').set('Authorization', `Bearer ${studentToken}`);
      const portfolioId = pRes.body.data.portfolio._id;

      // Execute a trade
      await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/trades`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ assetSymbol: 'GOLD_DIGITAL', tradeType: 'BUY', quantity: 2, pricePerUnit: 500 });

      const res = await request(app)
        .get(`/api/v1/portfolios/${portfolioId}/history`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.trades.length).toBe(1);
      expect(res.body.data.trades[0].assetSymbol).toBe('GOLD_DIGITAL');
    });

    it('5. POST /api/v1/portfolios/:id/savings-goals - should create a savings goal', async () => {
      const pRes = await request(app).get('/api/v1/portfolios/me').set('Authorization', `Bearer ${studentToken}`);
      const portfolioId = pRes.body.data.portfolio._id;

      const res = await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/savings-goals`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          title: 'Bicycle for Araku School Commute',
          targetAmount: 3000,
          targetMonth: 6,
          category: 'vehicle',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.goal.title).toBe('Bicycle for Araku School Commute');
      expect(res.body.data.goal.targetAmount).toBe(3000);
    });

    it('6. PATCH /api/v1/savings-goals/:id - should deposit cash and award points on completion', async () => {
      const pRes = await request(app).get('/api/v1/portfolios/me').set('Authorization', `Bearer ${studentToken}`);
      const portfolioId = pRes.body.data.portfolio._id;

      // Create goal for ₹1,000
      const goalRes = await request(app)
        .post(`/api/v1/portfolios/${portfolioId}/savings-goals`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ title: 'Study Tablet Fund', targetAmount: 1000 });
      const goalId = goalRes.body.data.goal._id;

      // Deposit full ₹1,000 to achieve goal
      const depositRes = await request(app)
        .patch(`/api/v1/savings-goals/${goalId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ amountToDeposit: 1000 });

      expect(depositRes.status).toBe(200);
      expect(depositRes.body.data.goal.isAchieved).toBe(true);
      expect(depositRes.body.data.percentAchieved).toBe(100);

      // Verify user awarded +100 XP
      const updatedUser = await User.findById(studentUser._id);
      expect(updatedUser.points).toBeGreaterThanOrEqual(100);
      const updatedSimulation = await Simulation.findById(simulationId);
      expect(updatedUser.virtualCash).toBe(updatedSimulation.virtualCash);
    });
  });

  describe('Part B: Financial Events & Scenario Endpoints', () => {
    it('7. GET /api/v1/events/available - should return available educational scenarios', async () => {
      const res = await request(app)
        .get('/api/v1/events/available')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.scenarios.length).toBeGreaterThanOrEqual(3);
      expect(res.body.data.scenarios[0].title.en).toBeDefined();
      expect(res.body.data.scenarios[0].title.te).toBeDefined();
    });

    it('8. POST /api/v1/simulations/:id/events/trigger - should trigger scenario dilemma', async () => {
      const res = await request(app)
        .post(`/api/v1/simulations/${simulationId}/events/trigger`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ scenarioId: 'BICYCLE_REPAIR' });

      expect(res.status).toBe(201);
      expect(res.body.data.event.status).toBe('triggered');
      expect(res.body.data.scenario.options.length).toBe(3);
    });

    it('8. POST /api/v1/simulations/:id/events/trigger - should PREVENT duplicate trigger in same month', async () => {
      await request(app)
        .post(`/api/v1/simulations/${simulationId}/events/trigger`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ scenarioId: 'BICYCLE_REPAIR' });

      // Trigger again immediately in same month
      const dupRes = await request(app)
        .post(`/api/v1/simulations/${simulationId}/events/trigger`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ scenarioId: 'BICYCLE_REPAIR' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.message).toMatch(/already been triggered/i);
    });

    it('9. GET /api/v1/simulations/:id/events/history - should retrieve event history', async () => {
      await request(app)
        .post(`/api/v1/simulations/${simulationId}/events/trigger`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ scenarioId: 'BICYCLE_REPAIR' });

      const res = await request(app)
        .get(`/api/v1/simulations/${simulationId}/events/history`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.events.length).toBe(1);
    });

    it('10. POST /api/v1/simulations/:id/decisions - should record choice, apply financial impact, and award XP', async () => {
      const trigRes = await request(app)
        .post(`/api/v1/simulations/${simulationId}/events/trigger`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ scenarioId: 'BICYCLE_REPAIR' });
      const eventId = trigRes.body.data.event._id;

      // Choose optimal option: Pay ₹400 from emergency savings
      const res = await request(app)
        .post(`/api/v1/simulations/${simulationId}/decisions`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          eventId,
          optionId: 'OPT_EMERGENCY_CASH',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.event.status).toBe('decided');
      expect(res.body.data.pointsAwarded).toBe(50);
      expect(res.body.data.learningReview.en).toMatch(/optimal choice/i);
    });

    it('11. GET /api/v1/events/:id/learning-review - should fetch bilingual learning review', async () => {
      const trigRes = await request(app)
        .post(`/api/v1/simulations/${simulationId}/events/trigger`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ scenarioId: 'BICYCLE_REPAIR' });
      const eventId = trigRes.body.data.event._id;

      await request(app)
        .post(`/api/v1/simulations/${simulationId}/decisions`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ eventId, optionId: 'OPT_EMERGENCY_CASH' });

      const res = await request(app)
        .get(`/api/v1/events/${eventId}/learning-review`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.learningReview.en).toBeDefined();
      expect(res.body.data.learningReview.te).toBeDefined();
    });

    it('12. GET /api/v1/scenarios/catalog - should return full catalog of educational scenarios', async () => {
      const res = await request(app)
        .get('/api/v1/scenarios/catalog')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.catalog.length).toBeGreaterThanOrEqual(3);
    });
  });
});
