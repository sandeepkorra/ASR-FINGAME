import mongoose from 'mongoose';

const holdingSchema = new mongoose.Schema(
  {
    assetSymbol: { type: String, required: true },
    assetName: { type: String, required: true },
    assetType: {
      type: String,
      enum: ['fixed_deposit', 'gold', 'mutual_fund', 'stock', 'bond'],
      required: true,
    },
    quantity: { type: Number, default: 0, min: 0 },
    averageBuyPrice: { type: Number, default: 0, min: 0 },
    currentMarketPrice: { type: Number, required: true, min: 0 },
    totalInvested: { type: Number, default: 0, min: 0 },
    currentValuation: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const portfolioSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    simulation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Simulation',
      index: true,
    },
    holdings: [holdingSchema],
    totalInvested: {
      type: Number,
      default: 0,
      min: 0,
    },
    currentPortfolioValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalRealizedProfitLoss: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Method to recalculate portfolio totals
portfolioSchema.methods.recalculate = function () {
  let invested = 0;
  let currentVal = 0;

  for (const h of this.holdings) {
    h.totalInvested = Number((h.quantity * h.averageBuyPrice).toFixed(2));
    h.currentValuation = Number((h.quantity * h.currentMarketPrice).toFixed(2));
    invested += h.totalInvested;
    currentVal += h.currentValuation;
  }

  this.totalInvested = Number(invested.toFixed(2));
  this.currentPortfolioValue = Number(currentVal.toFixed(2));
};

const Portfolio = mongoose.model('Portfolio', portfolioSchema);
export default Portfolio;
