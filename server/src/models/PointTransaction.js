import mongoose from 'mongoose';

const pointTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    points: {
      type: Number,
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'SCENARIO_DECISION',
        'MONTH_SAVINGS_BONUS',
        'ACHIEVEMENT_UNLOCKED',
        'ASSIGNMENT_COMPLETED',
        'PORTFOLIO_MILESTONE',
        'STARTING_BONUS',
      ],
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    referenceId: {
      type: String,
      default: null,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

pointTransactionSchema.index({ user: 1, createdAt: -1 });

const PointTransaction = mongoose.model('PointTransaction', pointTransactionSchema);
export default PointTransaction;
