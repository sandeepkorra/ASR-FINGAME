import mongoose from 'mongoose';

const userAchievementSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    achievementId: {
      type: String,
      required: true,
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
      default: 'savings',
    },
    badgeIcon: {
      type: String,
      default: 'Award',
    },
    pointsAwarded: {
      type: Number,
      required: true,
      default: 50,
      min: 0,
    },
    unlockedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index prevents duplicate awards
userAchievementSchema.index({ user: 1, achievementId: 1 }, { unique: true });

const UserAchievement = mongoose.model('UserAchievement', userAchievementSchema);
export default UserAchievement;
