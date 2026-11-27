import mongoose from 'mongoose';

const scenarioOptionSchema = new mongoose.Schema(
  {
    optionId: { type: String, required: true },
    title: {
      en: { type: String, required: true },
      te: { type: String, required: true },
    },
    consequence: {
      en: { type: String, required: true },
      te: { type: String, required: true },
    },
    financialImpact: { type: Number, required: true }, // negative (cost) or positive (gain)
    knowledgePoints: { type: Number, default: 20 },
    isOptimalChoice: { type: Boolean, default: false },
    learningReview: {
      en: { type: String, required: true },
      te: { type: String, required: true },
    },
  },
  { _id: false }
);

const scenarioSchema = new mongoose.Schema(
  {
    scenarioId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      en: { type: String, required: true },
      te: { type: String, required: true },
    },
    description: {
      en: { type: String, required: true },
      te: { type: String, required: true },
    },
    category: {
      type: String,
      enum: ['emergency', 'opportunity', 'market', 'education'],
      default: 'emergency',
    },
    triggerMonth: {
      type: Number,
      default: 1,
    },
    options: [scenarioOptionSchema],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    assignedClassrooms: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Classroom',
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Scenario = mongoose.model('Scenario', scenarioSchema);
export default Scenario;
