import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Classroom from '../src/models/Classroom.js';
import Assignment from '../src/models/Assignment.js';
import Scenario from '../src/models/Scenario.js';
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
  await Assignment.deleteMany({});
  await Scenario.deleteMany({});
  await RefreshToken.deleteMany({});
  await mongoose.connection.close();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Classroom.deleteMany({});
  await Assignment.deleteMany({});
  await Scenario.deleteMany({});
  await RefreshToken.deleteMany({});
});

describe('Phase 4: Classrooms and Teacher Scenario Builder API Suite (12 APIs)', () => {
  let teacherToken;
  let otherTeacherToken;
  let studentToken;
  let otherStudentToken;
  let teacherUser;
  let otherTeacherUser;
  let studentUser;
  let otherStudentUser;

  beforeEach(async () => {
    // 1. Register main Teacher
    const tRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Venkata Rao Teacher',
      email: 'venkata.teacher@asr.edu',
      username: 'venkata_teacher',
      password: 'Password@123',
      role: 'teacher',
      schoolOrCollege: 'Paderu High School, ASR District',
    });
    teacherToken = tRes.body.data.accessToken;
    teacherUser = tRes.body.data.user;

    // 2. Register other Teacher
    const otRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Savitri Teacher',
      email: 'savitri.teacher@asr.edu',
      username: 'savitri_teacher',
      password: 'Password@123',
      role: 'teacher',
      schoolOrCollege: 'Chintapalli Junior College, ASR District',
    });
    otherTeacherToken = otRes.body.data.accessToken;
    otherTeacherUser = otRes.body.data.user;

    // 3. Register main Student
    const sRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Kondababu Student',
      email: 'kondababu.student@asr.edu',
      username: 'kondababu_asr',
      password: 'Password@123',
      role: 'student',
      schoolOrCollege: 'Paderu High School, ASR District',
    });
    studentToken = sRes.body.data.accessToken;
    studentUser = sRes.body.data.user;

    // 4. Register other Student
    const osRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Malleswari Student',
      email: 'malleswari.student@asr.edu',
      username: 'malleswari_asr',
      password: 'Password@123',
      role: 'student',
      schoolOrCollege: 'Araku Valley School, ASR District',
    });
    otherStudentToken = osRes.body.data.accessToken;
    otherStudentUser = osRes.body.data.user;
  });

  // =========================================================================
  // Module 5: Classroom Endpoints (6 APIs)
  // =========================================================================

  describe('Module 5: Classroom Endpoints (6 APIs)', () => {
    let createdClassroomId;
    let classroomJoinCode;

    it('1. POST /api/v1/classrooms — Teacher creates classroom with auto-generated 6-char code', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          name: 'Class 10A Financial Champions',
          section: 'A',
          school: 'Paderu High School, ASR District',
          description: 'Gamified financial literacy pilot for tribal youth',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.classroom.name).toBe('Class 10A Financial Champions');
      expect(res.body.data.classroom.joinCode).toHaveLength(6);
      expect(res.body.data.classroom.teacher).toBe(teacherUser._id);
      expect(res.body.data.classroom.students).toEqual([]);

      createdClassroomId = res.body.data.classroom._id;
      classroomJoinCode = res.body.data.classroom.joinCode;
    });

    it('2. POST /api/v1/classrooms — Rejects student attempting to create classroom (403 Forbidden)', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          name: 'Unauthorized Student Class',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('3. POST /api/v1/classrooms — Rejects missing classroom name (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          description: 'Class without name',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/name is required/i);
    });

    it('4. POST /api/v1/classrooms/:id/join — Student joins classroom with valid join code', async () => {
      // Create classroom first
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 9B Financial Basics' });

      const cId = cRes.body.data.classroom._id;
      const code = cRes.body.data.classroom.joinCode;

      const joinRes = await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: code });

      expect(joinRes.status).toBe(200);
      expect(joinRes.body.success).toBe(true);
      expect(joinRes.body.message).toMatch(/successfully enrolled/i);
      expect(joinRes.body.data.classroom.studentCount).toBe(1);
    });

    it('5. POST /api/v1/classrooms/:id/join — Rejects invalid join code', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 9B Financial Basics' });

      const cId = cRes.body.data.classroom._id;

      const joinRes = await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: 'WRONG9' });

      expect(joinRes.status).toBe(400);
      expect(joinRes.body.success).toBe(false);
    });

    it('6. POST /api/v1/classrooms/:id/join — Rejects duplicate join request when already enrolled', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 8C Savings Club' });

      const cId = cRes.body.data.classroom._id;
      const code = cRes.body.data.classroom.joinCode;

      // First join
      await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: code });

      // Second join attempt
      const dupRes = await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: code });

      expect(dupRes.status).toBe(400);
      expect(dupRes.body.message).toMatch(/already enrolled/i);
    });

    it('7. POST /api/v1/classrooms/:id/join — Rejects teacher joining as a student', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Classroom for Teachers test' });

      const cId = cRes.body.data.classroom._id;
      const code = cRes.body.data.classroom.joinCode;

      const joinRes = await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${otherTeacherToken}`)
        .send({ joinCode: code });

      expect(joinRes.status).toBe(403);
      expect(joinRes.body.message).toMatch(/student/i);
    });

    it('8. GET /api/v1/classrooms/:id — Teacher owner retrieves classroom metadata', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 10A Financial Champions' });

      const cId = cRes.body.data.classroom._id;

      const res = await request(app)
        .get(`/api/v1/classrooms/${cId}`)
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.classroom.name).toBe('Class 10A Financial Champions');
      expect(res.body.data.classroom.teacher.name).toBe('Venkata Rao Teacher');
    });

    it('9. GET /api/v1/classrooms/:id — Enrolled student retrieves classroom metadata', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 10A Financial Champions' });

      const cId = cRes.body.data.classroom._id;
      const code = cRes.body.data.classroom.joinCode;

      // Student joins
      await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: code });

      // Student reads details
      const res = await request(app)
        .get(`/api/v1/classrooms/${cId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.classroom.name).toBe('Class 10A Financial Champions');
    });

    it('10. GET /api/v1/classrooms/:id — Forbids non-member student from accessing classroom', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Private Classroom' });

      const cId = cRes.body.data.classroom._id;

      const res = await request(app)
        .get(`/api/v1/classrooms/${cId}`)
        .set('Authorization', `Bearer ${otherStudentToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/forbidden/i);
    });

    it('11. GET /api/v1/classrooms/:id/students — Teacher owner fetches student roster', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 10B Cohort' });

      const cId = cRes.body.data.classroom._id;
      const code = cRes.body.data.classroom.joinCode;

      // Enroll student
      await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: code });

      const res = await request(app)
        .get(`/api/v1/classrooms/${cId}/students`)
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.count).toBe(1);
      expect(res.body.data.students[0].name).toBe('Kondababu Student');
    });

    it('12. GET /api/v1/classrooms/:id/students — Forbids students from accessing full student roster (Privacy protection)', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 10B Cohort' });

      const cId = cRes.body.data.classroom._id;
      const code = cRes.body.data.classroom.joinCode;

      await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: code });

      const res = await request(app)
        .get(`/api/v1/classrooms/${cId}/students`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/forbidden/i);
    });

    it('13. POST /api/v1/classrooms/:id/assignments — Teacher owner creates an assignment', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 10B Cohort' });

      const cId = cRes.body.data.classroom._id;

      const res = await request(app)
        .post(`/api/v1/classrooms/${cId}/assignments`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Emergency Fund 3-Month Plan',
          description: 'Allocate ₹2,000 to emergency savings without missing school expenses',
          type: 'budget_challenge',
          rewardPoints: 75,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.assignment.title).toBe('Emergency Fund 3-Month Plan');
      expect(res.body.data.assignment.rewardPoints).toBe(75);
    });

    it('14. POST /api/v1/classrooms/:id/assignments — Forbids non-owner teacher from creating assignments', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 10B Cohort' });

      const cId = cRes.body.data.classroom._id;

      const res = await request(app)
        .post(`/api/v1/classrooms/${cId}/assignments`)
        .set('Authorization', `Bearer ${otherTeacherToken}`)
        .send({
          title: 'Unauthorized Assignment',
        });

      expect(res.status).toBe(403);
    });

    it('15. GET /api/v1/classrooms/:id/progress — Teacher owner views cohort-wide progress report', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Progress Testing Class' });

      const cId = cRes.body.data.classroom._id;
      const code = cRes.body.data.classroom.joinCode;

      // Enroll student
      await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: code });

      // Add assignment
      await request(app)
        .post(`/api/v1/classrooms/${cId}/assignments`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ title: 'Complete Month 1 Simulation' });

      const res = await request(app)
        .get(`/api/v1/classrooms/${cId}/progress`)
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalStudents).toBe(1);
      expect(res.body.data.totalAssignments).toBe(1);
      expect(res.body.data.studentProgress).toHaveLength(1);
      expect(res.body.data.studentProgress[0].name).toBe('Kondababu Student');
    });

    it('16. GET /api/v1/classrooms/:id/progress — Enrolled student views personal progress without other students data', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Progress Testing Class' });

      const cId = cRes.body.data.classroom._id;
      const code = cRes.body.data.classroom.joinCode;

      await request(app)
        .post(`/api/v1/classrooms/${cId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ joinCode: code });

      await request(app)
        .post(`/api/v1/classrooms/${cId}/assignments`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ title: 'Complete Month 1 Simulation' });

      const res = await request(app)
        .get(`/api/v1/classrooms/${cId}/progress`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.assignments).toHaveLength(1);
      expect(res.body.data.assignments[0].myStatus).toBe('pending');
      expect(res.body.data.studentProgress).toBeUndefined(); // Does not leak other student records
    });
  });

  // =========================================================================
  // Module 6: Teacher Scenario Builder Endpoints (6 APIs)
  // =========================================================================

  describe('Module 6: Teacher Scenario Builder Endpoints (6 APIs)', () => {
    let createdScenarioId;

    it('17. POST /api/v1/teacher/scenarios — Teacher creates custom scenario draft with bilingual text', async () => {
      const res = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: {
            en: 'Comparing Loan Options for Higher Education',
            te: 'ఉన్నత విద్య కోసం రుణ ఎంపికల పోలిక',
          },
          description: {
            en: 'You need ₹5,000 for polytechnic entrance books and fees. Choose the safest financial route.',
            te: 'పాలిటెక్నిక్ ప్రవేశ పరీక్ష పుస్తకాలు మరియు ఫీజుల కోసం ₹5,000 అవసరం. సరైన ఆర్థిక మార్గాన్ని ఎంచుకోండి.',
          },
          category: 'education',
          options: [
            {
              optionId: 'OPT_BANK_SCHEME',
              title: {
                en: 'Govt Subsidized Student Education Loan (4% interest)',
                te: 'ప్రభుత్వ సబ్సిడీ విద్యార్థి విద్యా రుణం (4% వడ్డీ)',
              },
              consequence: {
                en: 'Low interest rate with grace period until graduation. Sustainable and safe.',
                te: 'తక్కువ వడ్డీ మరియు గ్రాడ్యుయేషన్ పూర్తయ్యే వరకు మారటోరియం లభిస్తుంది.',
              },
              financialImpact: -5000,
              knowledgePoints: 60,
              isOptimalChoice: true,
              learningReview: {
                en: 'Institutional education loans with interest subsidies protect students from usury.',
                te: 'సబ్సిడీతో కూడిన ప్రభుత్వ విద్యా రుణాలు విద్యార్థులను అధిక వడ్డీల నుండి కాపాడతాయి.',
              },
            },
            {
              optionId: 'OPT_MONEY_LENDER',
              title: {
                en: 'Local Moneylender Loan (36% annual interest)',
                te: 'స్థానిక వడ్డీ వ్యాపారి నుండి రుణం (వార్షిక 36% వడ్డీ)',
              },
              consequence: {
                en: 'Immediate cash received, but interest compounds and burdens family monthly income.',
                te: 'వెంటనే నగదు అందింది, కానీ అధిక వడ్డీ భారం కుటుంబంపై పడింది.',
              },
              financialImpact: -6800,
              knowledgePoints: 10,
              isOptimalChoice: false,
              learningReview: {
                en: 'Informal loans charge exorbitant interest that leads to multi-year debt traps.',
                te: 'అనధికారిక వడ్డీ వ్యాపారుల రుణాలు తీవ్రమైన అప్పుల ఊబికి దారితీస్తాయి.',
              },
            },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.scenario.status).toBe('draft');
      expect(res.body.data.scenario.isPublished).toBe(false);
      expect(res.body.data.scenario.author).toBe(teacherUser._id);
      expect(res.body.data.scenario.options).toHaveLength(2);

      createdScenarioId = res.body.data.scenario._id;
    });

    it('18. POST /api/v1/teacher/scenarios — Rejects student attempting to author scenario (403 Forbidden)', async () => {
      const res = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          title: 'Student Attempted Scenario',
          description: 'Test',
        });

      expect(res.status).toBe(403);
    });

    it('19. POST /api/v1/teacher/scenarios — Rejects scenario with fewer than 2 choices (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Single Choice Scenario',
          description: 'Invalid',
          options: [{ optionId: 'OPT_1', title: 'Only choice', financialImpact: -100 }],
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/at least 2 distinct decision choices/i);
    });

    it('20. GET /api/v1/teacher/scenarios — Teacher lists their authored scenarios', async () => {
      // Author 1 scenario
      await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Scenario A',
          description: 'Desc A',
          options: [
            { optionId: 'O1', title: 'O1', consequence: 'C1', financialImpact: 0, learningReview: 'L1' },
            { optionId: 'O2', title: 'O2', consequence: 'C2', financialImpact: -100, learningReview: 'L2' },
          ],
        });

      const res = await request(app)
        .get('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.count).toBeGreaterThanOrEqual(1);
    });

    it('21. GET /api/v1/teacher/scenarios/:id — Teacher fetches details of their scenario', async () => {
      const createRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Detailed Scenario',
          description: 'Full inspection test',
          options: [
            { optionId: 'O1', title: 'O1', consequence: 'C1', financialImpact: 0, learningReview: 'L1' },
            { optionId: 'O2', title: 'O2', consequence: 'C2', financialImpact: -50, learningReview: 'L2' },
          ],
        });

      const scId = createRes.body.data.scenario._id;

      const res = await request(app)
        .get(`/api/v1/teacher/scenarios/${scId}`)
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.scenario.description.en).toBe('Full inspection test');
    });

    it('22. GET /api/v1/teacher/scenarios/:id — Forbids another teacher from viewing draft scenario', async () => {
      const createRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Teacher 1 Draft',
          description: 'Private draft',
          options: [
            { optionId: 'O1', title: 'O1', consequence: 'C1', financialImpact: 0, learningReview: 'L1' },
            { optionId: 'O2', title: 'O2', consequence: 'C2', financialImpact: -50, learningReview: 'L2' },
          ],
        });

      const scId = createRes.body.data.scenario._id;

      const res = await request(app)
        .get(`/api/v1/teacher/scenarios/${scId}`)
        .set('Authorization', `Bearer ${otherTeacherToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/forbidden/i);
    });

    it('23. PATCH /api/v1/teacher/scenarios/:id — Teacher edits draft scenario properties', async () => {
      const createRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Initial Title',
          description: 'Initial Description',
          options: [
            { optionId: 'O1', title: 'O1', consequence: 'C1', financialImpact: 0, learningReview: 'L1' },
            { optionId: 'O2', title: 'O2', consequence: 'C2', financialImpact: -50, learningReview: 'L2' },
          ],
        });

      const scId = createRes.body.data.scenario._id;

      const updateRes = await request(app)
        .patch(`/api/v1/teacher/scenarios/${scId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: {
            en: 'Updated Scenario Title',
            te: 'నవీకరించబడిన శీర్షిక',
          },
          category: 'market',
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.scenario.title.en).toBe('Updated Scenario Title');
      expect(updateRes.body.data.scenario.category).toBe('market');
    });

    it('24. PATCH /api/v1/teacher/scenarios/:id — Forbids unauthorized teacher from editing another teacher scenario', async () => {
      const createRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Teacher 1 Scenario',
          description: 'Desc',
          options: [
            { optionId: 'O1', title: 'O1', consequence: 'C1', financialImpact: 0, learningReview: 'L1' },
            { optionId: 'O2', title: 'O2', consequence: 'C2', financialImpact: -50, learningReview: 'L2' },
          ],
        });

      const scId = createRes.body.data.scenario._id;

      const updateRes = await request(app)
        .patch(`/api/v1/teacher/scenarios/${scId}`)
        .set('Authorization', `Bearer ${otherTeacherToken}`)
        .send({
          title: 'Tampered Title',
        });

      expect(updateRes.status).toBe(403);
      expect(updateRes.body.message).toMatch(/forbidden/i);
    });

    it('25. POST /api/v1/teacher/scenarios/:id/publish — Validates and publishes scenario', async () => {
      const createRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: { en: 'Bicycle Breakdown Solution', te: 'సైకిల్ సమస్య పరిష్కారం' },
          description: { en: 'Choose optimal repair route', te: 'సరైన మరమ్మత్తు మార్గం' },
          options: [
            { optionId: 'O1', title: { en: 'Fix', te: 'బాగు' }, consequence: { en: 'Fixed', te: 'బాగుంది' }, financialImpact: -200, knowledgePoints: 50, learningReview: { en: 'Good', te: 'మంచిది' } },
            { optionId: 'O2', title: { en: 'Walk', te: 'నడక' }, consequence: { en: 'Tired', te: 'అలసట' }, financialImpact: 0, knowledgePoints: 10, learningReview: { en: 'Caution', te: 'హెచ్చరిక' } },
          ],
        });

      const scId = createRes.body.data.scenario._id;

      const pubRes = await request(app)
        .post(`/api/v1/teacher/scenarios/${scId}/publish`)
        .set('Authorization', `Bearer ${teacherToken}`);

      expect(pubRes.status).toBe(200);
      expect(pubRes.body.success).toBe(true);
      expect(pubRes.body.data.scenario.status).toBe('published');
      expect(pubRes.body.data.scenario.isPublished).toBe(true);
    });

    it('26. POST /api/v1/teacher/scenarios/:id/publish — Forbids another teacher from publishing scenario', async () => {
      const createRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: { en: 'T1 Scenario', te: 'T1' },
          description: { en: 'Desc', te: 'వివరణ' },
          options: [
            { optionId: 'O1', title: { en: 'O1', te: 'O1' }, consequence: { en: 'C1', te: 'C1' }, financialImpact: 0, learningReview: { en: 'L1', te: 'L1' } },
            { optionId: 'O2', title: { en: 'O2', te: 'O2' }, consequence: { en: 'C2', te: 'C2' }, financialImpact: -50, learningReview: { en: 'L2', te: 'L2' } },
          ],
        });

      const scId = createRes.body.data.scenario._id;

      const pubRes = await request(app)
        .post(`/api/v1/teacher/scenarios/${scId}/publish`)
        .set('Authorization', `Bearer ${otherTeacherToken}`);

      expect(pubRes.status).toBe(403);
    });

    it('27. POST /api/v1/teacher/scenarios/:id/assign — Assigns published scenario to classroom', async () => {
      // 1. Create classroom
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 10A Assign Target' });
      const classroomId = cRes.body.data.classroom._id;

      // 2. Create scenario & publish it
      const sRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: { en: 'Loan vs Grant Dilemma', te: 'రుణం వర్సెస్ గ్రాంట్' },
          description: { en: 'Evaluating financial aid', te: 'ఆర్థిక సహాయం అంచనా' },
          options: [
            { optionId: 'O1', title: { en: 'Grant', te: 'గ్రాంట్' }, consequence: { en: 'No debt', te: 'అప్పు లేదు' }, financialImpact: 1000, knowledgePoints: 50, learningReview: { en: 'Best', te: 'ఉత్తమం' } },
            { optionId: 'O2', title: { en: 'Loan', te: 'రుణం' }, consequence: { en: 'Debt', te: 'అప్పు' }, financialImpact: -500, knowledgePoints: 20, learningReview: { en: 'Caution', te: 'హెచ్చరిక' } },
          ],
        });
      const scenarioId = sRes.body.data.scenario._id;

      await request(app)
        .post(`/api/v1/teacher/scenarios/${scenarioId}/publish`)
        .set('Authorization', `Bearer ${teacherToken}`);

      // 3. Assign to classroom
      const assignRes = await request(app)
        .post(`/api/v1/teacher/scenarios/${scenarioId}/assign`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          classroomId,
          instructions: 'Complete this scenario before Friday class',
          rewardPoints: 60,
        });

      expect(assignRes.status).toBe(201);
      expect(assignRes.body.success).toBe(true);
      expect(assignRes.body.data.assignment.scenario).toBe(scenarioId);
      expect(assignRes.body.data.assignment.rewardPoints).toBe(60);
    });

    it('28. POST /api/v1/teacher/scenarios/:id/assign — Rejects assigning an unpublished draft scenario', async () => {
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Class 10A Assign Target' });
      const classroomId = cRes.body.data.classroom._id;

      // Create draft scenario (not published)
      const sRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Unpublished Draft Scenario',
          description: 'Draft test',
          options: [
            { optionId: 'O1', title: 'O1', consequence: 'C1', financialImpact: 0, learningReview: 'L1' },
            { optionId: 'O2', title: 'O2', consequence: 'C2', financialImpact: -10, learningReview: 'L2' },
          ],
        });
      const scenarioId = sRes.body.data.scenario._id;

      const assignRes = await request(app)
        .post(`/api/v1/teacher/scenarios/${scenarioId}/assign`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          classroomId,
        });

      expect(assignRes.status).toBe(400);
      expect(assignRes.body.message).toMatch(/cannot assign a draft scenario/i);
    });

    it('29. POST /api/v1/teacher/scenarios/:id/assign — Forbids assigning to another teacher classroom', async () => {
      // Teacher 2 classroom
      const cRes = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${otherTeacherToken}`)
        .send({ name: 'Teacher 2 Class' });
      const otherClassroomId = cRes.body.data.classroom._id;

      // Teacher 1 scenario (published)
      const sRes = await request(app)
        .post('/api/v1/teacher/scenarios')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: { en: 'T1 Pub Scenario', te: 'T1' },
          description: { en: 'Desc', te: 'వివరణ' },
          options: [
            { optionId: 'O1', title: { en: 'O1', te: 'O1' }, consequence: { en: 'C1', te: 'C1' }, financialImpact: 0, learningReview: { en: 'L1', te: 'L1' } },
            { optionId: 'O2', title: { en: 'O2', te: 'O2' }, consequence: { en: 'C2', te: 'C2' }, financialImpact: -10, learningReview: { en: 'L2', te: 'L2' } },
          ],
        });
      const scenarioId = sRes.body.data.scenario._id;

      await request(app)
        .post(`/api/v1/teacher/scenarios/${scenarioId}/publish`)
        .set('Authorization', `Bearer ${teacherToken}`);

      // Teacher 1 tries to assign to Teacher 2's classroom
      const assignRes = await request(app)
        .post(`/api/v1/teacher/scenarios/${scenarioId}/assign`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          classroomId: otherClassroomId,
        });

      expect(assignRes.status).toBe(403);
      expect(assignRes.body.message).toMatch(/only assign scenarios to your own classrooms/i);
    });
  });
});
