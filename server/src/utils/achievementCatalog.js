import Achievement from '../models/Achievement.js';
import UserAchievement from '../models/UserAchievement.js';
import PointTransaction from '../models/PointTransaction.js';
import Simulation from '../models/Simulation.js';
import SimulationEvent from '../models/SimulationEvent.js';
import Trade from '../models/Trade.js';
import SavingsGoal from '../models/SavingsGoal.js';
import User from '../models/User.js';

export const DEFAULT_ACHIEVEMENTS = [
  {
    achievementId: 'SAVINGS_STARTER',
    title: {
      en: 'Savings Starter',
      te: 'పొదుపు ప్రారంభకుడు',
    },
    description: {
      en: 'Advanced to Month 2 with positive net monthly savings.',
      te: 'ధనాత్మక నికర పొదుపుతో 2వ నెలకు ప్రవేశించారు.',
    },
    category: 'savings',
    badgeIcon: 'Coins',
    points: 50,
  },
  {
    achievementId: 'BUDGET_MASTER',
    title: {
      en: 'Budget Discipline Master',
      te: 'బడ్జెట్ క్రమశిక్షణ మాస్టర్',
    },
    description: {
      en: 'Completed a simulation month without exceeding any category budget limit.',
      te: 'ఏ కేటగిరీ బడ్జెట్ పరిమితిని మించకుండా ఒక నెలను పూర్తి చేశారు.',
    },
    category: 'budgeting',
    badgeIcon: 'Award',
    points: 75,
  },
  {
    achievementId: 'EMERGENCY_SHIELD',
    title: {
      en: 'Emergency Shield Protector',
      te: 'అత్యవసర రక్షణ కవచం',
    },
    description: {
      en: 'Maintained an emergency reserve fund to absorb sudden unexpected costs.',
      te: 'అనుకోని ఖర్చులను తట్టుకోవడానికి అత్యవసర నిధిని నిలబెట్టుకున్నారు.',
    },
    category: 'emergency',
    badgeIcon: 'Shield',
    points: 60,
  },
  {
    achievementId: 'PRUDENT_INVESTOR',
    title: {
      en: 'Prudent Asset Investor',
      te: 'వివేకవంతమైన పెట్టుబడిదారు',
    },
    description: {
      en: 'Executed a simulated trade in Fixed Deposit, Sovereign Gold, or Index Funds.',
      te: 'ఫిక్స్‌డ్ డిపాజిట్ లేదా డిజిటల్ గోల్డ్‌లో వర్చువల్ పెట్టుబడి చేశారు.',
    },
    category: 'investing',
    badgeIcon: 'TrendingUp',
    points: 50,
  },
  {
    achievementId: 'GOAL_CRUSHER',
    title: {
      en: 'Savings Goal Crusher',
      te: 'లక్ష్య సాధకుడు',
    },
    description: {
      en: '100% completed a planned savings goal (such as a bicycle or education fund).',
      te: 'నిర్ణయించుకున్న పొదుపు లక్ష్యాన్ని (సైకిల్ లేదా విద్య) 100% పూర్తి చేశారు.',
    },
    category: 'savings',
    badgeIcon: 'Target',
    points: 80,
  },
  {
    achievementId: 'DECISION_MAKER',
    title: {
      en: 'Financial Dilemma Solver',
      te: 'ఆర్థిక సమస్య పరిష్కర్త',
    },
    description: {
      en: 'Resolved a real-world dilemma scenario and reviewed educational consequences.',
      te: 'నిజ జీవిత ఆర్థిక సవాలును పరిష్కరించి ఫలితాలను సమీక్షించారు.',
    },
    category: 'decisions',
    badgeIcon: 'Compass',
    points: 40,
  },
  {
    achievementId: 'CENTURY_CLUB',
    title: {
      en: '100 Knowledge Points Milestone',
      te: 'శతక పాయింట్ల మైలురాయి',
    },
    description: {
      en: 'Accumulated 100+ literacy XP across simulations and quizzes.',
      te: 'సిమ్యులేషన్ల ద్వారా 100 కంటే ఎక్కువ నాలెడ్జ్ పాయింట్లు సాధించారు.',
    },
    category: 'mastery',
    badgeIcon: 'Sparkles',
    points: 100,
  },
];

export const seedDefaultAchievements = async () => {
  for (const ach of DEFAULT_ACHIEVEMENTS) {
    await Achievement.findOneAndUpdate(
      { achievementId: ach.achievementId },
      ach,
      { upsert: true, new: true }
    );
  }
};

/**
 * Evaluates student actions and automatically awards newly qualified achievements.
 * Enforces duplicate prevention.
 */
export const checkAndAwardAchievements = async (userId) => {
  const user = await User.findById(userId);
  if (!user || user.role !== 'student') return [];

  // Ensure default achievements are seeded
  await seedDefaultAchievements();

  const newlyUnlocked = [];

  // Helper to unlock an achievement safely
  const attemptUnlock = async (achievementId) => {
    const existing = await UserAchievement.findOne({ user: user._id, achievementId });
    if (existing) return; // Already awarded - duplicate award prevention

    const badgeSpec = await Achievement.findOne({ achievementId });
    if (!badgeSpec) return;

    try {
      const unlocked = await UserAchievement.create({
        user: user._id,
        achievementId: badgeSpec.achievementId,
        title: badgeSpec.title,
        description: badgeSpec.description,
        category: badgeSpec.category,
        badgeIcon: badgeSpec.badgeIcon,
        pointsAwarded: badgeSpec.points,
      });

      user.points = (user.points || 0) + badgeSpec.points;
      await user.save();

      await PointTransaction.create({
        user: user._id,
        points: badgeSpec.points,
        action: 'ACHIEVEMENT_UNLOCKED',
        description: `Unlocked badge: ${badgeSpec.title.en}`,
        referenceId: badgeSpec.achievementId,
        balanceAfter: user.points,
      });

      newlyUnlocked.push(unlocked);
    } catch (err) {
      // Ignore duplicate key race condition error
      if (err.code !== 11000) throw err;
    }
  };

  // 1. CENTURY_CLUB: Points >= 100
  if ((user.points || 0) >= 100) {
    await attemptUnlock('CENTURY_CLUB');
  }

  // Check active simulations
  const simulations = await Simulation.find({ user: user._id });

  for (const sim of simulations) {
    // 2. SAVINGS_STARTER: Month >= 2 or positive net savings
    if (sim.currentMonth >= 2 || sim.monthlyRecords?.some((r) => r.netSavings > 0)) {
      await attemptUnlock('SAVINGS_STARTER');
    }

    // 3. BUDGET_MASTER: Month completed without exceeding budget
    if (sim.monthlyRecords?.some((r) => !r.hasOverBudget)) {
      await attemptUnlock('BUDGET_MASTER');
    }
  }

  // 4. EMERGENCY_SHIELD: Virtual cash >= 4000 or emergency event handled
  if ((user.virtualCash || 0) >= 4000) {
    await attemptUnlock('EMERGENCY_SHIELD');
  }

  // 5. PRUDENT_INVESTOR: At least 1 trade executed
  const tradeCount = await Trade.countDocuments({ user: user._id });
  if (tradeCount > 0) {
    await attemptUnlock('PRUDENT_INVESTOR');
  }

  // 6. GOAL_CRUSHER: At least 1 savings goal completed
  const completedGoals = await SavingsGoal.countDocuments({ user: user._id, isCompleted: true });
  if (completedGoals > 0) {
    await attemptUnlock('GOAL_CRUSHER');
  }

  // 7. DECISION_MAKER: At least 1 event decision recorded
  const decidedEvents = await SimulationEvent.countDocuments({ user: user._id, status: 'decided' });
  if (decidedEvents > 0) {
    await attemptUnlock('DECISION_MAKER');
  }

  return newlyUnlocked;
};
