/**
 * Financial Calculation Rules for ASR_FinGamiiedSimulator
 * Educational formulas designed to teach smart money habits.
 */

/**
 * Calculate Monthly Savings: Total Income minus Total Expenses.
 */
export const calculateMonthlySavings = (income, expenses) => {
  return Number((Number(income) - Number(expenses)).toFixed(2));
};

/**
 * Calculate Savings Rate (%): (Savings / Income) * 100
 * Only calculated if income is strictly positive.
 */
export const calculateSavingsRate = (savings, income) => {
  if (!income || Number(income) <= 0) return 0;
  const rate = (Number(savings) / Number(income)) * 100;
  return Number(Math.max(0, rate).toFixed(2));
};

/**
 * Calculate Emergency Fund Ratio:
 * Current virtual liquid cash divided by estimated monthly essential expenses.
 */
export const calculateEmergencyFundRatio = (liquidCash, essentialExpenses) => {
  const baseExpenses = Number(essentialExpenses) > 0 ? Number(essentialExpenses) : 1500;
  return Number((Number(liquidCash) / baseExpenses).toFixed(2));
};

/**
 * Calculate Financial Health Score (0 - 100):
 * - Up to 40 pts: Savings rate (Target >= 20%)
 * - Up to 30 pts: Emergency fund buffer (Target >= 1.0 month of essentials)
 * - Up to 30 pts: Budget discipline (0 over-budget categories)
 */
export const calculateFinancialHealthScore = ({
  savingsRate,
  emergencyFundRatio,
  overBudgetCategoriesCount = 0,
}) => {
  let score = 0;

  // 1. Savings Rate component (max 40)
  if (savingsRate >= 25) {
    score += 40;
  } else if (savingsRate >= 15) {
    score += 30;
  } else if (savingsRate >= 5) {
    score += 15;
  } else if (savingsRate > 0) {
    score += 5;
  }

  // 2. Emergency Fund component (max 30)
  if (emergencyFundRatio >= 1.5) {
    score += 30;
  } else if (emergencyFundRatio >= 1.0) {
    score += 25;
  } else if (emergencyFundRatio >= 0.5) {
    score += 15;
  } else if (emergencyFundRatio > 0.2) {
    score += 5;
  }

  // 3. Budget Discipline component (max 30)
  if (overBudgetCategoriesCount === 0) {
    score += 30;
  } else if (overBudgetCategoriesCount === 1) {
    score += 15;
  } else {
    score += 5;
  }

  return Math.min(100, Math.max(0, Math.round(score)));
};
