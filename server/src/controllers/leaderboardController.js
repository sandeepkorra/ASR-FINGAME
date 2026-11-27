import User from '../models/User.js';
import Classroom from '../models/Classroom.js';
import Achievement from '../models/Achievement.js';
import UserAchievement from '../models/UserAchievement.js';
import PointTransaction from '../models/PointTransaction.js';
import { seedDefaultAchievements, checkAndAwardAchievements } from '../utils/achievementCatalog.js';

/**
 * GET /api/v1/leaderboards/global
 * Global student rankings based on literacy points, virtual cash, and registration date
 */
export const getGlobalLeaderboard = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const query = { role: 'student', status: 'active' };

    const total = await User.countDocuments(query);

    // Primary sort: points (desc), Secondary: virtualCash (desc), Tertiary: createdAt (asc - tie breaker)
    const students = await User.find(query)
      .sort({ points: -1, virtualCash: -1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .select('name username schoolOrCollege district points virtualCash');

    const leaderboard = students.map((s, index) => ({
      rank: skip + index + 1,
      userId: s._id,
      name: s.name,
      username: s.username,
      schoolOrCollege: s.schoolOrCollege,
      district: s.district,
      points: s.points,
      virtualCash: s.virtualCash,
    }));

    return res.status(200).json({
      success: true,
      data: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
        leaderboard,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/leaderboards/classroom/:id
 * Classroom-specific student rankings (Permitted members only)
 */
export const getClassroomLeaderboard = async (req, res, next) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id);

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found.',
      });
    }

    // Permission check
    const isTeacherOwner = classroom.teacher.toString() === req.user._id.toString();
    const isEnrolled = classroom.students.some((s) => s.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isTeacherOwner && !isEnrolled && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to view this classroom’s leaderboard.',
      });
    }

    const students = await User.find({
      _id: { $in: classroom.students },
      status: 'active',
    })
      .sort({ points: -1, virtualCash: -1, createdAt: 1 })
      .select('name username schoolOrCollege points virtualCash');

    const leaderboard = students.map((s, index) => ({
      rank: index + 1,
      userId: s._id,
      name: s.name,
      username: s.username,
      schoolOrCollege: s.schoolOrCollege,
      points: s.points,
      virtualCash: s.virtualCash,
    }));

    return res.status(200).json({
      success: true,
      data: {
        classroomId: classroom._id,
        classroomName: classroom.name,
        rankCount: leaderboard.length,
        leaderboard,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/achievements
 * Catalog of available system achievement badges
 */
export const getAchievementsCatalog = async (req, res, next) => {
  try {
    await seedDefaultAchievements();
    const achievements = await Achievement.find().sort({ points: 1 });

    return res.status(200).json({
      success: true,
      data: {
        count: achievements.length,
        achievements,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/users/me/achievements
 * Retrieve badges unlocked by the authenticated user
 */
export const getMyAchievements = async (req, res, next) => {
  try {
    // Automatically evaluate dynamic milestone completions
    await checkAndAwardAchievements(req.user._id);

    const userAchievements = await UserAchievement.find({ user: req.user._id }).sort({ unlockedAt: -1 });

    const totalPointsFromAchievements = userAchievements.reduce((sum, a) => sum + (a.pointsAwarded || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        count: userAchievements.length,
        totalPointsFromAchievements,
        achievements: userAchievements,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/users/me/points
 * Detailed ledger of knowledge points earned from documented learning actions
 */
export const getMyPoints = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('points');
    const transactions = await PointTransaction.find({ user: req.user._id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: {
        currentBalance: user.points || 0,
        transactionsCount: transactions.length,
        history: transactions,
      },
    });
  } catch (err) {
    next(err);
  }
};
