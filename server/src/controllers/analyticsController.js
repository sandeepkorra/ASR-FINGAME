import User from '../models/User.js';
import Simulation from '../models/Simulation.js';
import SimulationEvent from '../models/SimulationEvent.js';
import Portfolio from '../models/Portfolio.js';
import SavingsGoal from '../models/SavingsGoal.js';
import Classroom from '../models/Classroom.js';
import Assignment from '../models/Assignment.js';
import {
  calculateSavingsRate,
  calculateEmergencyFundRatio,
  calculateFinancialHealthScore,
} from '../utils/financialFormulas.js';

/**
 * GET /api/v1/analytics/me/overview
 * Comprehensive personal financial metrics and progress overview
 */
export const getMyOverview = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    // Fetch active simulation
    const simulation = await Simulation.findOne({ user: user._id, status: { $ne: 'abandoned' } }).sort({ updatedAt: -1 });

    // Fetch portfolio
    const portfolio = await Portfolio.findOne({ user: user._id });

    // Fetch savings goals
    const goals = await SavingsGoal.find({ user: user._id });
    const completedGoalsCount = goals.filter((g) => g.isCompleted).length;
    const totalGoalsSaved = goals.reduce((sum, g) => sum + (g.currentSaved || 0), 0);

    // Fetch decision events
    const resolvedEventsCount = await SimulationEvent.countDocuments({
      user: user._id,
      status: 'decided',
    });

    // Calculate average savings rate
    let avgSavingsRate = 0;
    if (simulation && simulation.monthlyRecords && simulation.monthlyRecords.length > 0) {
      const sumRates = simulation.monthlyRecords.reduce((acc, r) => acc + (r.savingsRate || 0), 0);
      avgSavingsRate = Math.round(sumRates / simulation.monthlyRecords.length);
    }

    return res.status(200).json({
      success: true,
      data: {
        virtualCash: user.virtualCash || 0,
        knowledgePoints: user.points || 0,
        simulation: simulation
          ? {
              simulationId: simulation._id,
              currentMonth: simulation.currentMonth,
              maxMonths: simulation.maxMonths,
              status: simulation.status,
              averageSavingsRate: avgSavingsRate,
            }
          : null,
        portfolio: portfolio
          ? {
              totalInvested: portfolio.totalInvested || 0,
              currentPortfolioValue: portfolio.currentPortfolioValue || 0,
              totalRealizedProfitLoss: portfolio.totalRealizedProfitLoss || 0,
              activeHoldingsCount: (portfolio.holdings || []).filter((h) => h.quantity > 0).length,
            }
          : null,
        savingsGoals: {
          totalCount: goals.length,
          completedCount: completedGoalsCount,
          totalSaved: totalGoalsSaved,
        },
        resolvedDilemmasCount: resolvedEventsCount,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/analytics/me/decisions
 * Chronological record of dilemmas faced, chosen outcomes, and decision quality
 */
export const getMyDecisions = async (req, res, next) => {
  try {
    const events = await SimulationEvent.find({
      user: req.user._id,
      status: 'decided',
    })
      .populate('scenario', 'title description category options')
      .sort({ updatedAt: -1 });

    let netFinancialImpact = 0;
    let totalPointsAwarded = 0;
    let optimalChoicesCount = 0;

    const decisions = events.map((ev) => {
      netFinancialImpact += ev.financialImpact || 0;
      totalPointsAwarded += ev.knowledgePointsAwarded || 0;

      // Determine if optimal
      const chosenOpt = ev.scenario?.options?.find((o) => o.optionId === ev.chosenOptionId);
      const isOptimal = chosenOpt?.isOptimalChoice || false;
      if (isOptimal) optimalChoicesCount++;

      return {
        eventId: ev._id,
        month: ev.month,
        scenarioTitle: ev.scenario?.title || { en: 'Financial Dilemma', te: 'ఆర్థిక సందర్భం' },
        category: ev.scenario?.category || 'emergency',
        chosenOptionId: ev.chosenOptionId,
        chosenOptionTitle: chosenOpt?.title || { en: 'Selected Option', te: 'ఎంచుకున్న ఆప్షన్' },
        financialImpact: ev.financialImpact || 0,
        knowledgePointsAwarded: ev.knowledgePointsAwarded || 0,
        isOptimalChoice: isOptimal,
        learningReview: ev.learningReview,
        decidedAt: ev.updatedAt,
      };
    });

    const totalDecisions = decisions.length;
    const decisionQualityScore = totalDecisions > 0 ? Math.round((optimalChoicesCount / totalDecisions) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalDecisions,
        optimalChoicesCount,
        decisionQualityScore,
        netFinancialImpact,
        totalPointsAwarded,
        decisions,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/analytics/me/financial-health
 * Detailed Financial Health Scorecard (0 - 100) and actionable bilingual recommendations
 */
export const getMyFinancialHealth = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const simulation = await Simulation.findOne({ user: user._id, status: { $ne: 'abandoned' } }).sort({ updatedAt: -1 });

    const liquidCash = user.virtualCash || 0;
    const baseMonthlyExpenses = 1500; // Benchmark for ASR district student simulation

    let savingsRate = 0;
    let overBudgetCategoriesCount = 0;

    if (simulation) {
      if (simulation.monthlyRecords && simulation.monthlyRecords.length > 0) {
        const latestRecord = simulation.monthlyRecords[simulation.monthlyRecords.length - 1];
        savingsRate = latestRecord.savingsRate || 0;
        overBudgetCategoriesCount = latestRecord.hasOverBudget ? 1 : 0;
      } else {
        savingsRate = calculateSavingsRate(simulation.totalSavings, simulation.totalIncome);
      }
    }

    const emergencyFundRatio = calculateEmergencyFundRatio(liquidCash, baseMonthlyExpenses);
    const financialHealthScore = calculateFinancialHealthScore({
      savingsRate,
      emergencyFundRatio,
      overBudgetCategoriesCount,
    });

    // Determine qualitative rating
    let rating = 'Needs Mentoring';
    if (financialHealthScore >= 80) rating = 'Excellent';
    else if (financialHealthScore >= 60) rating = 'Good';
    else if (financialHealthScore >= 40) rating = 'Moderate';

    // Tailored bilingual pedagogical advice
    let adviceEn = 'Keep practicing monthly budgeting and maintain at least ₹3,000 liquid reserve.';
    let adviceTe = 'నెలవారీ బడ్జెట్ పరిమితులను పాటించండి మరియు కనీసం ₹3,000 అత్యవసర నగదును సిద్ధంగా ఉంచుకోండి.';

    if (emergencyFundRatio < 1.0) {
      adviceEn = 'Priority: Build your emergency fund buffer to at least 1 month of essential expenses (₹1,500+).';
      adviceTe = 'ప్రాధాన్యత: అత్యవసర ఖర్చుల కోసం కనీసం 1 నెలకు సరిపడే అత్యవసర నిధిని (₹1,500+) పెంచుకోండి.';
    } else if (savingsRate < 20) {
      adviceEn = 'Aim to increase your monthly savings rate to at least 20% by curbing impulse discretionary spending.';
      adviceTe = 'అనవసర ఖర్చులను తగ్గించుకొని మీ నెలవారీ పొదుపు రేటును కనీసం 20% వరకు పెంచడానికి ప్రయత్నించండి.';
    } else if (overBudgetCategoriesCount > 0) {
      adviceEn = 'Review your budget categories to ensure spending does not exceed your defined monthly caps.';
      adviceTe = 'మీరు నిర్ణయించుకున్న కేటగిరీ పరిమితులను మించకుండా ఖర్చులపై నియంత్రణ పాటించండి.';
    }

    return res.status(200).json({
      success: true,
      data: {
        financialHealthScore,
        rating,
        components: {
          savingsRate,
          emergencyFundRatio,
          overBudgetCategoriesCount,
          liquidCash,
        },
        recommendations: {
          en: adviceEn,
          te: adviceTe,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/analytics/classrooms/:id
 * Classroom aggregated financial literacy and vulnerability analytics (Teacher Owner or Admin only)
 */
export const getClassroomAnalytics = async (req, res, next) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id).populate('students', 'name username points virtualCash');

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found.',
      });
    }

    const isTeacherOwner = classroom.teacher.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isTeacherOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Access restricted to the classroom teacher owner or administrator.',
      });
    }

    const totalStudents = classroom.students.length;

    if (totalStudents === 0) {
      return res.status(200).json({
        success: true,
        data: {
          classroomId: classroom._id,
          classroomName: classroom.name,
          totalStudents: 0,
          averages: { points: 0, virtualCash: 0, healthScore: 0 },
          vulnerabilityAlerts: { lowCashCount: 0, lowHealthScoreCount: 0 },
        },
      });
    }

    let sumPoints = 0;
    let sumCash = 0;
    let sumHealthScore = 0;
    let lowCashCount = 0;
    let lowHealthScoreCount = 0;

    for (const student of classroom.students) {
      sumPoints += student.points || 0;
      sumCash += student.virtualCash || 0;

      if ((student.virtualCash || 0) < 2500) lowCashCount++;

      const emergencyRatio = calculateEmergencyFundRatio(student.virtualCash || 0, 1500);
      const hScore = calculateFinancialHealthScore({
        savingsRate: 15,
        emergencyFundRatio: emergencyRatio,
        overBudgetCategoriesCount: 0,
      });

      sumHealthScore += hScore;
      if (hScore < 50) lowHealthScoreCount++;
    }

    return res.status(200).json({
      success: true,
      data: {
        classroomId: classroom._id,
        classroomName: classroom.name,
        totalStudents,
        averages: {
          points: Math.round(sumPoints / totalStudents),
          virtualCash: Math.round(sumCash / totalStudents),
          healthScore: Math.round(sumHealthScore / totalStudents),
        },
        vulnerabilityAlerts: {
          lowCashCount,
          lowHealthScoreCount,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/analytics/classrooms/:id/report
 * Exportable classroom evaluation and progress report (Teacher Owner or Admin only)
 */
export const getClassroomReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id).populate('students', 'name username schoolOrCollege points virtualCash');

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found.',
      });
    }

    const isTeacherOwner = classroom.teacher.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isTeacherOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Access restricted to the classroom teacher owner or administrator.',
      });
    }

    const assignments = await Assignment.find({ classroom: classroom._id });

    const studentReports = classroom.students.map((student) => {
      let completedAssignments = 0;
      assignments.forEach((a) => {
        const sub = a.submissions?.find((s) => s.student.toString() === student._id.toString());
        if (sub && sub.status === 'completed') completedAssignments++;
      });

      const emergencyRatio = calculateEmergencyFundRatio(student.virtualCash || 0, 1500);
      const healthScore = calculateFinancialHealthScore({
        savingsRate: 20,
        emergencyFundRatio: emergencyRatio,
        overBudgetCategoriesCount: 0,
      });

      let riskStatus = 'Stable';
      if (healthScore < 45 || (student.virtualCash || 0) < 2000) {
        riskStatus = 'Needs Support';
      } else if (healthScore < 65) {
        riskStatus = 'Moderate';
      }

      return {
        studentId: student._id,
        name: student.name,
        username: student.username,
        school: student.schoolOrCollege,
        points: student.points || 0,
        virtualCash: student.virtualCash || 0,
        completedAssignments,
        totalAssignments: assignments.length,
        healthScore,
        riskStatus,
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        reportMetadata: {
          classroomId: classroom._id,
          classroomName: classroom.name,
          section: classroom.section,
          school: classroom.school,
          generatedAt: new Date().toISOString(),
          totalEnrolledStudents: classroom.students.length,
          totalClassroomAssignments: assignments.length,
        },
        studentReports,
        pedagogicalSummary: {
          keyObservation:
            studentReports.length > 0
              ? 'Students with active savings goals demonstrate stronger emergency buffer ratios.'
              : 'Classroom is newly formed; no student activity recorded yet.',
          recommendedNextStep: 'Assign the Emergency Healthcare Dilemma scenario to reinforce rainy-day fund protection.',
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
