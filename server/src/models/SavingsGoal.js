import mongoose from 'mongoose';

const savingsGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    portfolio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount is required'],
      min: [100, 'Target amount must be at least ₹100'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, 'Allocated savings cannot be negative'],
    },
    targetMonth: {
      type: Number,
      default: 6,
      min: 1,
    },
    category: {
      type: String,
      enum: ['education', 'vehicle', 'electronics', 'emergency', 'other'],
      default: 'education',
    },
    isAchieved: {
      type: Boolean,
      default: false,
    },
    achievedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

savingsGoalSchema.index({ user: 1, isAchieved: 1 });

const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema);
export default SavingsGoal;
