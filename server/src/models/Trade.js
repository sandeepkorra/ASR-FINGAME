import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema(
  {
    portfolio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    simulation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Simulation',
      index: true,
    },
    assetSymbol: {
      type: String,
      required: true,
      trim: true,
    },
    assetName: {
      type: String,
      required: true,
      trim: true,
    },
    tradeType: {
      type: String,
      enum: ['BUY', 'SELL'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [0.0001, 'Quantity must be positive'],
    },
    pricePerUnit: {
      type: Number,
      required: true,
      min: [0.01, 'Price must be positive'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0.01, 'Total amount must be positive'],
    },
    realizedProfitLoss: {
      type: Number,
      default: 0,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

tradeSchema.index({ portfolio: 1, date: -1 });

const Trade = mongoose.model('Trade', tradeSchema);
export default Trade;
