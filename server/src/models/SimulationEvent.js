import mongoose from 'mongoose';

const simulationEventSchema = new mongoose.Schema(
  {
    simulation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Simulation',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    scenario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
      required: true,
    },
    scenarioId: {
      type: String,
      required: true,
    },
    month: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['triggered', 'decided'],
      default: 'triggered',
    },
    chosenOptionId: {
      type: String,
      default: null,
    },
    financialImpact: {
      type: Number,
      default: 0,
    },
    knowledgePointsAwarded: {
      type: Number,
      default: 0,
    },
    learningReview: {
      en: { type: String, default: '' },
      te: { type: String, default: '' },
    },
    decidedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent triggering the exact same scenario twice in the same month for a simulation
simulationEventSchema.index({ simulation: 1, scenarioId: 1, month: 1 }, { unique: true });

const SimulationEvent = mongoose.model('SimulationEvent', simulationEventSchema);
export default SimulationEvent;
