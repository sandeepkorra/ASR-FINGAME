import Scenario from '../models/Scenario.js';
import SimulationEvent from '../models/SimulationEvent.js';
import Simulation from '../models/Simulation.js';
import User from '../models/User.js';
import { DEFAULT_SCENARIOS } from '../utils/scenarioCatalog.js';

// Auto-seed scenarios if none exist
const ensureScenariosSeeded = async () => {
  const count = await Scenario.countDocuments();
  if (count === 0) {
    await Scenario.insertMany(DEFAULT_SCENARIOS);
  }
};

export const getAvailableEvents = async (req, res, next) => {
  try {
    await ensureScenariosSeeded();
    const scenarios = await Scenario.find({ isPublished: true });

    return res.status(200).json({
      success: true,
      count: scenarios.length,
      data: { scenarios },
    });
  } catch (err) {
    next(err);
  }
};

export const triggerEvent = async (req, res, next) => {
  try {
    await ensureScenariosSeeded();

    const simulation = await Simulation.findById(req.params.id);
    if (!simulation) {
      return res.status(404).json({ success: false, message: 'Simulation not found.' });
    }

    if (simulation.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot trigger events for another user simulation.' });
    }

    const { scenarioId } = req.body;
    let scenario;

    if (scenarioId) {
      scenario = await Scenario.findOne({ scenarioId });
    } else {
      // Pick an eligible published scenario
      scenario = await Scenario.findOne({ isPublished: true });
    }

    if (!scenario) {
      return res.status(404).json({ success: false, message: 'No eligible scenario found.' });
    }

    // Protection against duplicate triggers in the same month
    const existingTrigger = await SimulationEvent.findOne({
      simulation: simulation._id,
      scenarioId: scenario.scenarioId,
      month: simulation.currentMonth,
    });

    if (existingTrigger) {
      return res.status(409).json({
        success: false,
        message: `Scenario '${scenario.scenarioId}' has already been triggered for Month ${simulation.currentMonth}.`,
        data: { event: existingTrigger },
      });
    }

    const event = await SimulationEvent.create({
      simulation: simulation._id,
      user: req.user._id,
      scenario: scenario._id,
      scenarioId: scenario.scenarioId,
      month: simulation.currentMonth,
      status: 'triggered',
    });

    return res.status(201).json({
      success: true,
      message: 'Financial learning dilemma triggered!',
      data: {
        event,
        scenario: {
          scenarioId: scenario.scenarioId,
          title: scenario.title,
          description: scenario.description,
          category: scenario.category,
          options: scenario.options,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getEventHistory = async (req, res, next) => {
  try {
    const simulation = await Simulation.findById(req.params.id);
    if (!simulation) {
      return res.status(404).json({ success: false, message: 'Simulation not found.' });
    }

    if (simulation.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot view another user event history.' });
    }

    const events = await SimulationEvent.find({ simulation: simulation._id })
      .populate('scenario')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      data: { events },
    });
  } catch (err) {
    next(err);
  }
};

export const recordDecision = async (req, res, next) => {
  try {
    const simulation = await Simulation.findById(req.params.id);
    if (!simulation) {
      return res.status(404).json({ success: false, message: 'Simulation not found.' });
    }

    if (simulation.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot make decisions for another user.' });
    }

    const { eventId, optionId } = req.body;
    if (!eventId || !optionId) {
      return res.status(400).json({ success: false, message: 'eventId and optionId are required.' });
    }

    const event = await SimulationEvent.findById(eventId).populate('scenario');
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (event.status === 'decided') {
      return res.status(400).json({ success: false, message: 'A decision has already been recorded for this event.' });
    }

    const scenario = event.scenario;
    const selectedOption = scenario.options.find((opt) => opt.optionId === optionId);

    if (!selectedOption) {
      return res.status(400).json({
        success: false,
        message: `Option '${optionId}' is invalid for this dilemma.`,
      });
    }

    // Apply financial impact (ensure student cash doesn't drop below 0 unless emergency loan)
    const impact = selectedOption.financialImpact;
    if (impact < 0 && simulation.virtualCash + impact < 0) {
      // Allow taking the hit but floor at 0 virtual cash (educational learning opportunity)
      simulation.virtualCash = 0;
    } else {
      simulation.virtualCash = Number((simulation.virtualCash + impact).toFixed(2));
    }

    await simulation.save();
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        points: selectedOption.knowledgePoints,
        virtualCash: impact,
      },
    });

    // Update event record
    event.status = 'decided';
    event.chosenOptionId = optionId;
    event.financialImpact = impact;
    event.knowledgePointsAwarded = selectedOption.knowledgePoints;
    event.learningReview = selectedOption.learningReview;
    event.decidedAt = new Date();
    await event.save();

    return res.status(200).json({
      success: true,
      message: 'Decision recorded successfully!',
      data: {
        event,
        chosenOption: selectedOption,
        learningReview: selectedOption.learningReview,
        newVirtualCash: simulation.virtualCash,
        pointsAwarded: selectedOption.knowledgePoints,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getLearningReview = async (req, res, next) => {
  try {
    const event = await SimulationEvent.findById(req.params.id).populate('scenario');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (event.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot view another user learning review.' });
    }

    return res.status(200).json({
      success: true,
      data: {
        eventId: event._id,
        scenarioTitle: event.scenario?.title,
        status: event.status,
        chosenOptionId: event.chosenOptionId,
        financialImpact: event.financialImpact,
        knowledgePointsAwarded: event.knowledgePointsAwarded,
        learningReview: event.learningReview,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getScenarioCatalog = async (req, res, next) => {
  try {
    await ensureScenariosSeeded();
    const catalog = await Scenario.find({ isPublished: true });

    return res.status(200).json({
      success: true,
      count: catalog.length,
      data: { catalog },
    });
  } catch (err) {
    next(err);
  }
};
