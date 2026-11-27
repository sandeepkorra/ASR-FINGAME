import mongoose from 'mongoose';
import Scenario from '../models/Scenario.js';
import Classroom from '../models/Classroom.js';
import Assignment from '../models/Assignment.js';

// Normalize localized text ({ en, te } or string fallback)
const normalizeLocalized = (val, defaultVal = '') => {
  if (!val) return { en: defaultVal, te: defaultVal };
  if (typeof val === 'string') return { en: val.trim(), te: val.trim() };
  return {
    en: (val.en || val.te || defaultVal).trim(),
    te: (val.te || val.en || defaultVal).trim(),
  };
};

/**
 * POST /api/v1/teacher/scenarios
 * Create a new custom scenario draft (Teacher or Admin only)
 */
export const createTeacherScenario = async (req, res, next) => {
  try {
    const { scenarioId, title, description, category, triggerMonth, options } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Scenario title is required.',
      });
    }

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'Scenario description is required.',
      });
    }

    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'A scenario must contain at least 2 distinct decision choices.',
      });
    }

    // Validate options structure
    const formattedOptions = [];
    for (let i = 0; i < options.length; i++) {
      const opt = options[i];
      if (!opt.title || !opt.consequence) {
        return res.status(400).json({
          success: false,
          message: `Option ${i + 1} must have a title and consequence.`,
        });
      }

      if (typeof opt.financialImpact !== 'number') {
        return res.status(400).json({
          success: false,
          message: `Option ${i + 1} must have a numeric financialImpact value.`,
        });
      }

      formattedOptions.push({
        optionId: opt.optionId || `OPT_${i + 1}`,
        title: normalizeLocalized(opt.title, `Option ${i + 1}`),
        consequence: normalizeLocalized(opt.consequence, 'Consequence applied.'),
        financialImpact: opt.financialImpact,
        knowledgePoints: typeof opt.knowledgePoints === 'number' ? opt.knowledgePoints : 25,
        isOptimalChoice: Boolean(opt.isOptimalChoice),
        learningReview: normalizeLocalized(opt.learningReview, 'Review your financial choice carefully.'),
      });
    }

    const uniqueId =
      scenarioId && scenarioId.trim()
        ? scenarioId.trim().toUpperCase()
        : `TEACHER_${req.user._id.toString().slice(-4).toUpperCase()}_${Date.now()}`;

    // Ensure scenarioId uniqueness
    const existing = await Scenario.findOne({ scenarioId: uniqueId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A scenario with this scenarioId already exists.',
      });
    }

    const scenario = await Scenario.create({
      scenarioId: uniqueId,
      title: normalizeLocalized(title),
      description: normalizeLocalized(description),
      category: category && ['emergency', 'opportunity', 'market', 'education'].includes(category) ? category : 'education',
      triggerMonth: Number(triggerMonth) || 1,
      options: formattedOptions,
      author: req.user._id,
      status: 'draft',
      isPublished: false,
      assignedClassrooms: [],
    });

    return res.status(201).json({
      success: true,
      message: 'Custom scenario draft created successfully',
      data: { scenario },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/teacher/scenarios
 * List all scenarios authored by the requesting teacher
 */
export const getTeacherScenarios = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { author: req.user._id };
    const scenarios = await Scenario.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: {
        count: scenarios.length,
        scenarios,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/teacher/scenarios/:id
 * Retrieve details of a specific scenario
 */
export const getTeacherScenarioById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const scenario = mongoose.Types.ObjectId.isValid(id)
      ? await Scenario.findById(id)
      : await Scenario.findOne({ scenarioId: id.toUpperCase() });

    if (!scenario) {
      return res.status(404).json({
        success: false,
        message: 'Scenario not found.',
      });
    }

    // Role and ownership check
    if (
      scenario.author &&
      scenario.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to view another teacher’s scenario.',
      });
    }

    return res.status(200).json({
      success: true,
      data: { scenario },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/teacher/scenarios/:id
 * Edit draft scenario properties (Author or Admin only)
 */
export const updateTeacherScenario = async (req, res, next) => {
  try {
    const { id } = req.params;

    const scenario = mongoose.Types.ObjectId.isValid(id)
      ? await Scenario.findById(id)
      : await Scenario.findOne({ scenarioId: id.toUpperCase() });

    if (!scenario) {
      return res.status(404).json({
        success: false,
        message: 'Scenario not found.',
      });
    }

    // Ownership check
    if (
      scenario.author &&
      scenario.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot modify a scenario authored by another teacher.',
      });
    }

    const { title, description, category, triggerMonth, options } = req.body;

    if (title) scenario.title = normalizeLocalized(title);
    if (description) scenario.description = normalizeLocalized(description);
    if (category && ['emergency', 'opportunity', 'market', 'education'].includes(category)) {
      scenario.category = category;
    }
    if (typeof triggerMonth === 'number') scenario.triggerMonth = triggerMonth;

    if (options) {
      if (!Array.isArray(options) || options.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'A scenario must contain at least 2 distinct decision choices.',
        });
      }

      const formatted = options.map((opt, i) => ({
        optionId: opt.optionId || `OPT_${i + 1}`,
        title: normalizeLocalized(opt.title, `Option ${i + 1}`),
        consequence: normalizeLocalized(opt.consequence, 'Consequence applied.'),
        financialImpact: typeof opt.financialImpact === 'number' ? opt.financialImpact : 0,
        knowledgePoints: typeof opt.knowledgePoints === 'number' ? opt.knowledgePoints : 25,
        isOptimalChoice: Boolean(opt.isOptimalChoice),
        learningReview: normalizeLocalized(opt.learningReview, 'Review your financial choice carefully.'),
      }));
      scenario.options = formatted;
    }

    await scenario.save();

    return res.status(200).json({
      success: true,
      message: 'Scenario updated successfully',
      data: { scenario },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/teacher/scenarios/:id/publish
 * Validate scenario choices, outcomes & scoring rules, then transition to published
 */
export const publishTeacherScenario = async (req, res, next) => {
  try {
    const { id } = req.params;

    const scenario = mongoose.Types.ObjectId.isValid(id)
      ? await Scenario.findById(id)
      : await Scenario.findOne({ scenarioId: id.toUpperCase() });

    if (!scenario) {
      return res.status(404).json({
        success: false,
        message: 'Scenario not found.',
      });
    }

    // Ownership check
    if (
      scenario.author &&
      scenario.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot publish a scenario authored by another teacher.',
      });
    }

    // Comprehensive validation for publishing
    if (!scenario.title?.en || !scenario.title?.te) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Scenario must have complete bilingual titles (English & Telugu) before publishing.',
      });
    }

    if (!scenario.description?.en || !scenario.description?.te) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Scenario must have complete bilingual descriptions before publishing.',
      });
    }

    if (!scenario.options || scenario.options.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Scenario must have at least 2 valid options to be published.',
      });
    }

    for (let i = 0; i < scenario.options.length; i++) {
      const opt = scenario.options[i];
      if (typeof opt.financialImpact !== 'number') {
        return res.status(400).json({
          success: false,
          message: `Validation Error: Option ${i + 1} has an invalid non-numeric financialImpact.`,
        });
      }

      if (opt.knowledgePoints < 0 || opt.knowledgePoints > 500) {
        return res.status(400).json({
          success: false,
          message: `Validation Error: Option ${i + 1} knowledgePoints must be between 0 and 500.`,
        });
      }
    }

    scenario.status = 'published';
    scenario.isPublished = true;
    await scenario.save();

    return res.status(200).json({
      success: true,
      message: 'Scenario validated and published successfully',
      data: { scenario },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/teacher/scenarios/:id/assign
 * Assign published scenario to a teacher's classroom
 */
export const assignTeacherScenario = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { classroomId, dueDate, rewardPoints, instructions } = req.body;

    if (!classroomId) {
      return res.status(400).json({
        success: false,
        message: 'ClassroomId is required to assign this scenario.',
      });
    }

    const scenario = mongoose.Types.ObjectId.isValid(id)
      ? await Scenario.findById(id)
      : await Scenario.findOne({ scenarioId: id.toUpperCase() });

    if (!scenario) {
      return res.status(404).json({
        success: false,
        message: 'Scenario not found.',
      });
    }

    // Ownership check on scenario
    if (
      scenario.author &&
      scenario.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot assign a scenario authored by another teacher.',
      });
    }

    // Ensure scenario is published
    if (scenario.status !== 'published' && !scenario.isPublished) {
      return res.status(400).json({
        success: false,
        message: 'Cannot assign a draft scenario. Please publish the scenario first.',
      });
    }

    const classroom = await Classroom.findById(classroomId);
    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found.',
      });
    }

    // Ownership check on classroom
    if (classroom.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only assign scenarios to your own classrooms.',
      });
    }

    const assignment = await Assignment.create({
      classroom: classroom._id,
      teacher: req.user._id,
      title: instructions || scenario.title.en,
      description: scenario.description.en,
      type: 'scenario',
      scenario: scenario._id,
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      rewardPoints: rewardPoints ? Number(rewardPoints) : 50,
      submissions: classroom.students.map((studentId) => ({
        student: studentId,
        status: 'pending',
        score: 0,
      })),
    });

    if (!scenario.assignedClassrooms.some((c) => c.toString() === classroom._id.toString())) {
      scenario.assignedClassrooms.push(classroom._id);
      await scenario.save();
    }

    return res.status(201).json({
      success: true,
      message: 'Scenario assigned to classroom successfully',
      data: { assignment },
    });
  } catch (err) {
    next(err);
  }
};
