import mongoose from 'mongoose';

const monthlyRecordSchema = new mongoose.Schema(
  {
    month: { type: Number, required: true },
    openingBalance: { type: Number, required: true },
    income: { type: Number, required: true },
    expenses: { type: Number, required: true },
    savings: { type: Number, required: true },
    closingBalance: { type: Number, required: true },
    savingsRate: { type: Number, default: 0 },
    processedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const budgetSchema = new mongoose.Schema(
  {
    food: { type: Number, default: 1000, min: 0 },
    educationSupplies: { type: Number, default: 500, min: 0 },
    transport: { type: Number, default: 300, min: 0 },
    personalCare: { type: Number, default: 400, min: 0 },
    entertainment: { type: Number, default: 300, min: 0 },
    savings: { type: Number, default: 500, min: 0 },
  },
  { _id: false }
);

const simulationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'ASR Student Financial Journey',
    },
    status: {
      type: String,
      enum: ['draft', 'running', 'paused', 'completed'],
      default: 'draft',
      index: true,
    },
    currentMonth: {
      type: Number,
      default: 1,
      min: 1,
    },
    maxMonths: {
      type: Number,
      default: 12,
      min: 1,
    },
    virtualCash: {
      type: Number,
      default: 5000, // ₹5,000 initial virtual cash
      min: 0,
    },
    baseMonthlyIncome: {
      type: Number,
      default: 3000, // ₹3,000 monthly virtual stipend/earnings
      min: 0,
    },
    emergencyFundTarget: {
      type: Number,
      default: 2000,
      min: 0,
    },
    budget: {
      type: budgetSchema,
      default: () => ({}),
    },
    monthlyRecords: [monthlyRecordSchema],
    lastAdvancedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Simulation = mongoose.model('Simulation', simulationSchema);
export default Simulation;
