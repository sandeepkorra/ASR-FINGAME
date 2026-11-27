import mongoose from 'mongoose';

export const INCOME_CATEGORIES = [
  'stipend',
  'scholarship',
  'part_time_work',
  'allowance',
  'gift',
  'other_income',
];

export const EXPENSE_CATEGORIES = [
  'food',
  'educationSupplies',
  'transport',
  'personalCare',
  'entertainment',
  'utilities',
  'emergency',
  'other_expense',
];

const financialTransactionSchema = new mongoose.Schema(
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
    month: {
      type: Number,
      required: true,
      min: 1,
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    isEssential: {
      type: Boolean,
      default: false,
    },
    amount: {
      type: Number,
      required: true,
      min: [0.01, 'Amount must be greater than zero'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters'],
      default: '',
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

// Compound index for fast monthly lookups
financialTransactionSchema.index({ simulation: 1, month: 1, type: 1 });

const FinancialTransaction = mongoose.model('FinancialTransaction', financialTransactionSchema);
export default FinancialTransaction;
