import mongoose from 'mongoose';
import AdminAuditLog from '../models/AdminAuditLog.js';
import RefreshToken from '../models/RefreshToken.js';
import Scenario from '../models/Scenario.js';
import Simulation from '../models/Simulation.js';
import User from '../models/User.js';

const USER_STATUSES = ['active', 'suspended', 'pending'];
const USER_ROLES = ['student', 'teacher', 'admin'];
const SCENARIO_STATUSES = ['draft', 'published', 'archived'];
const SCENARIO_CATEGORIES = ['emergency', 'opportunity', 'market', 'education'];
const MAX_PAGE_SIZE = 100;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (query, res, defaultLimit = 20) => {
  const rawPage = query.page;
  const rawLimit = query.limit;
  const page = rawPage === undefined ? 1 : Number(rawPage);
  const limit = rawLimit === undefined ? defaultLimit : Number(rawLimit);

  if (
    (rawPage !== undefined && (typeof rawPage !== 'string' || !/^\d+$/.test(rawPage))) ||
    (rawLimit !== undefined && (typeof rawLimit !== 'string' || !/^\d+$/.test(rawLimit))) ||
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > MAX_PAGE_SIZE ||
    !Number.isSafeInteger((page - 1) * limit)
  ) {
    res.status(400).json({
      success: false,
      message: `Pagination requires a positive integer page and a limit between 1 and ${MAX_PAGE_SIZE}.`,
    });
    return null;
  }

  return { page, limit, skip: (page - 1) * limit };
};

const rejectUnknownFilters = (query, allowed, res) => {
  const unknown = Object.keys(query).filter((key) => !allowed.includes(key));
  if (unknown.length === 0) return false;

  res.status(400).json({
    success: false,
    message: `Unsupported filter: ${unknown[0]}.`,
  });
  return true;
};

const validObjectId = (id) => /^[a-f\d]{24}$/i.test(id);
const validPatchBody = (body) => body !== null && typeof body === 'object' && !Array.isArray(body);

const saveAuditLog = (actor, action, targetType, targetId, field, from, to) =>
  AdminAuditLog.create({
    actor: actor._id,
    action,
    targetType,
    targetId,
    changes: { field, from, to },
  });

const isLastActiveAdmin = async (user) => {
  if (user.role !== 'admin' || user.status !== 'active') return false;
  return (await User.countDocuments({ role: 'admin', status: 'active' })) <= 1;
};

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [totalUsers, activeUsers, suspendedUsers, totalScenarios, publishedScenarios, simulations] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ status: 'active' }),
        User.countDocuments({ status: 'suspended' }),
        Scenario.countDocuments(),
        Scenario.countDocuments({ status: 'published', isPublished: true }),
        Simulation.countDocuments(),
      ]);

    return res.status(200).json({
      success: true,
      data: {
        users: { total: totalUsers, active: activeUsers, suspended: suspendedUsers },
        scenarios: { total: totalScenarios, published: publishedScenarios },
        simulations: { total: simulations },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminUsers = async (req, res, next) => {
  try {
    if (rejectUnknownFilters(req.query, ['page', 'limit', 'role', 'status', 'search'], res)) return;
    const pagination = parsePagination(req.query, res);
    if (!pagination) return;

    const filter = {};
    if (req.query.role !== undefined) {
      if (!USER_ROLES.includes(req.query.role)) {
        return res.status(400).json({ success: false, message: 'Invalid role filter.' });
      }
      filter.role = req.query.role;
    }
    if (req.query.status !== undefined) {
      if (!USER_STATUSES.includes(req.query.status)) {
        return res.status(400).json({ success: false, message: 'Invalid status filter.' });
      }
      filter.status = req.query.status;
    }
    if (req.query.search !== undefined) {
      if (typeof req.query.search !== 'string') {
        return res.status(400).json({ success: false, message: 'Search must be a single text value.' });
      }
      const search = req.query.search.trim();
      if (search.length < 1 || search.length > 100) {
        return res.status(400).json({ success: false, message: 'Search must be 1 to 100 characters.' });
      }
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: pattern }, { email: pattern }, { username: pattern }];
    }

    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .select('-password -__v')
        .sort({ createdAt: -1, _id: 1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: pagination.page,
          limit: pagination.limit,
          totalPages: Math.ceil(total / pagination.limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateAdminUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validPatchBody(req.body)) {
      return res.status(400).json({ success: false, message: 'A JSON object is required.' });
    }
    const { status } = req.body;
    if (!validObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user identifier.' });
    }
    if (Object.keys(req.body).length !== 1 || !USER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Request must contain only a valid status: ${USER_STATUSES.join(', ')}.`,
      });
    }
    if (id === req.user._id.toString() && status !== 'active') {
      return res.status(400).json({ success: false, message: 'Administrators cannot change their own account status.' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.status === status) {
      return res.status(200).json({ success: true, message: 'User status is unchanged.', data: { user } });
    }
    if (await isLastActiveAdmin(user) && status !== 'active') {
      return res.status(409).json({ success: false, message: 'Cannot deactivate the last active administrator.' });
    }

    const previousStatus = user.status;
    user.status = status;
    await user.save();
    if (status !== 'active') await RefreshToken.deleteMany({ user: user._id });
    await saveAuditLog(req.user, 'user.status.updated', 'user', user._id, 'status', previousStatus, status);

    return res.status(200).json({
      success: true,
      message: 'User status updated successfully.',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

export const updateAdminUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validPatchBody(req.body)) {
      return res.status(400).json({ success: false, message: 'A JSON object is required.' });
    }
    const { role } = req.body;
    if (!validObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user identifier.' });
    }
    if (Object.keys(req.body).length !== 1 || !USER_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Request must contain only a valid role: ${USER_ROLES.join(', ')}.`,
      });
    }
    if (role === 'admin' && id !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Administrator privileges must be provisioned outside this endpoint.',
      });
    }
    if (id === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'Administrators cannot change their own role.' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === role) {
      return res.status(200).json({ success: true, message: 'User role is unchanged.', data: { user } });
    }
    if (await isLastActiveAdmin(user)) {
      return res.status(409).json({ success: false, message: 'Cannot demote the last active administrator.' });
    }

    const previousRole = user.role;
    user.role = role;
    await user.save();
    await saveAuditLog(req.user, 'user.role.updated', 'user', user._id, 'role', previousRole, role);

    return res.status(200).json({
      success: true,
      message: 'User role updated successfully.',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminScenarios = async (req, res, next) => {
  try {
    if (rejectUnknownFilters(req.query, ['page', 'limit', 'status', 'category', 'search'], res)) return;
    const pagination = parsePagination(req.query, res);
    if (!pagination) return;

    const filter = {};
    if (req.query.status !== undefined) {
      if (!SCENARIO_STATUSES.includes(req.query.status)) {
        return res.status(400).json({ success: false, message: 'Invalid scenario status filter.' });
      }
      filter.status = req.query.status;
    }
    if (req.query.category !== undefined) {
      if (!SCENARIO_CATEGORIES.includes(req.query.category)) {
        return res.status(400).json({ success: false, message: 'Invalid scenario category filter.' });
      }
      filter.category = req.query.category;
    }
    if (req.query.search !== undefined) {
      if (typeof req.query.search !== 'string') {
        return res.status(400).json({ success: false, message: 'Search must be a single text value.' });
      }
      const search = req.query.search.trim();
      if (search.length < 1 || search.length > 100) {
        return res.status(400).json({ success: false, message: 'Search must be 1 to 100 characters.' });
      }
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ scenarioId: pattern }, { 'title.en': pattern }, { 'title.te': pattern }];
    }

    const [total, scenarios] = await Promise.all([
      Scenario.countDocuments(filter),
      Scenario.find(filter)
        .sort({ createdAt: -1, _id: 1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        scenarios,
        pagination: {
          total,
          page: pagination.page,
          limit: pagination.limit,
          totalPages: Math.ceil(total / pagination.limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateAdminScenarioStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validPatchBody(req.body)) {
      return res.status(400).json({ success: false, message: 'A JSON object is required.' });
    }
    const { status } = req.body;
    if (!validObjectId(id) || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid scenario identifier.' });
    }
    if (Object.keys(req.body).length !== 1 || !SCENARIO_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Request must contain only a valid status: ${SCENARIO_STATUSES.join(', ')}.`,
      });
    }

    const scenario = await Scenario.findById(id);
    if (!scenario) return res.status(404).json({ success: false, message: 'Scenario not found.' });
    if (scenario.status === status) {
      const expectedPublished = status === 'published';
      if (scenario.isPublished !== expectedPublished) {
        scenario.isPublished = expectedPublished;
        await scenario.save();
      }
      return res.status(200).json({ success: true, message: 'Scenario status is unchanged.', data: { scenario } });
    }

    const previousStatus = scenario.status;
    scenario.status = status;
    scenario.isPublished = status === 'published';
    await scenario.save();
    await saveAuditLog(
      req.user,
      'scenario.status.updated',
      'scenario',
      scenario._id,
      'status',
      previousStatus,
      status
    );

    return res.status(200).json({
      success: true,
      message: 'Scenario status updated successfully.',
      data: { scenario },
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminAuditLogs = async (req, res, next) => {
  try {
    if (rejectUnknownFilters(req.query, ['page', 'limit', 'actorId', 'action', 'targetType', 'from', 'to'], res)) return;
    const pagination = parsePagination(req.query, res, 50);
    if (!pagination) return;

    const filter = {};
    if (req.query.actorId !== undefined) {
      if (!validObjectId(req.query.actorId)) {
        return res.status(400).json({ success: false, message: 'Invalid actor identifier.' });
      }
      filter.actor = req.query.actorId;
    }
    if (req.query.action !== undefined) {
      if (!['user.status.updated', 'user.role.updated', 'scenario.status.updated'].includes(req.query.action)) {
        return res.status(400).json({ success: false, message: 'Invalid audit action filter.' });
      }
      filter.action = req.query.action;
    }
    if (req.query.targetType !== undefined) {
      if (!['user', 'scenario'].includes(req.query.targetType)) {
        return res.status(400).json({ success: false, message: 'Invalid audit target type filter.' });
      }
      filter.targetType = req.query.targetType;
    }
    for (const dateKey of ['from', 'to']) {
      if (
        req.query[dateKey] !== undefined &&
        (typeof req.query[dateKey] !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(
            req.query[dateKey]
          ))
      ) {
        return res.status(400).json({ success: false, message: `Invalid ${dateKey} date filter.` });
      }
    }
    const from = req.query.from === undefined ? null : new Date(req.query.from);
    const to = req.query.to === undefined ? null : new Date(req.query.to);
    if ((from && Number.isNaN(from.getTime())) || (to && Number.isNaN(to.getTime()))) {
      return res.status(400).json({ success: false, message: 'Invalid date filter.' });
    }
    if (to && /^\d{4}-\d{2}-\d{2}$/.test(req.query.to)) to.setUTCHours(23, 59, 59, 999);
    if (from && to && from > to) {
      return res.status(400).json({ success: false, message: '"from" must be earlier than or equal to "to".' });
    }
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = from;
      if (to) filter.createdAt.$lte = to;
    }

    const [total, logs] = await Promise.all([
      AdminAuditLog.countDocuments(filter),
      AdminAuditLog.find(filter)
        .populate('actor', 'name username role')
        .sort({ createdAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        logs,
        pagination: {
          total,
          page: pagination.page,
          limit: pagination.limit,
          totalPages: Math.ceil(total / pagination.limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
