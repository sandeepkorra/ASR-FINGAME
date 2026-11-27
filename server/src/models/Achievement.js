import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    achievementId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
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
      enum: ['savings', 'budgeting', 'investing', 'emergency', 'decisions', 'mastery'],
      default: 'savings',
    },
    badgeIcon: {
      type: String,
      default: 'Award',
    },
    points: {
      type: Number,
      required: true,
      default: 50,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Achievement = mongoose.model('Achievement', achievementSchema);
export default Achievement;
