import Simulation from '../models/Simulation.js';
import FinancialTransaction, {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
} from '../models/FinancialTransaction.js';
import User from '../models/User.js';
import {
  calculateMonthlySavings,
  calculateSavingsRate,
  calculateEmergencyFundRatio,
  calculateFinancialHealthScore,
} from '../utils/financialFormulas.js';

// Helper to check simulation ownership
const verifyOwnership = (simulation, user) => {
  return simulation.user.toString() === user._id.toString() || user.role === 'admin';
};

export const createSimulation = async (req, res, next) => {
  try {
    const { title, maxMonths } = req.body;

    const simulation = await Simulation.create({
      user: req.user._id,
      title: title?.trim() || `${req.user.name}'s Financial Literacy Journey`,
      maxMonths: maxMonths ? Math.min(24, Math.max(1, Number(maxMonths))) : 12,
      virtualCash: 5000, // ₹5,000 virtual starting money
      baseMonthlyIncome: 3000,
      currentMonth: 1,
      status: 'draft',
      budget: {
        food: 1000,
        educationSupplies: 500,
        transport: 300,
        personalCare: 400,
        entertainment: 300,
        savings: 500,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Simulation created successfully with ₹5,000 starting virtual cash.',
      data: { simulation },
    });
  } catch (err) {
    next(err);
  }
};

export const getSimulation = async (req, res, next) => {
  try {
    const simulation = await Simulation.findById(req.params.id);

    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: 'Simulation not found.',
      });
    }

    if (!verifyOwnership(simulation, req.user)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You do not have permission to view another student's simulation.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { simulation },
    });
  } catch (err) {
    next(err);
  }
};

export const startSimulation = async (req, res, next) => {
  try {
    const simulation = await Simulation.findById(req.params.id);

    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: 'Simulation not found.',
      });
    }

    if (!verifyOwnership(simulation, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Cannot start another user simulation.',
      });
    }

    if (simulation.status === 'running') {
      return res.status(200).json({
        success: true,
        message: 'Simulation is already running.',
        data: { simulation },
      });
    }

    if (simulation.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Completed simulation cannot be restarted.',
      });
    }

    simulation.status = 'running';

    // Deposit month 1 base stipend if not already recorded
    const existingStipend = await FinancialTransaction.findOne({
      simulation: simulation._id,
      month: 1,
      category: 'stipend',
    });

    if (!existingStipend) {
      await FinancialTransaction.create({
        simulation: simulation._id,
        user: req.user._id,
        month: 1,
        type: 'income',
        category: 'stipend',
        isEssential: true,
        amount: simulation.baseMonthlyIncome,
        description: 'Month 1 Student Stipend / Part-time wage',
      });

      simulation.virtualCash += simulation.baseMonthlyIncome;
      await User.findByIdAndUpdate(req.user._id, { $inc: { virtualCash: simulation.baseMonthlyIncome } });
    }

    await simulation.save();

    return res.status(200).json({
      success: true,
      message: 'Simulation started successfully. Month 1 active!',
      data: { simulation },
    });
  } catch (err) {
    next(err);
  }
};

export const advanceMonth = async (req, res, next) => {
  try {
    const simulation = await Simulation.findById(req.params.id);

    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: 'Simulation not found.',
      });
    }

    if (!verifyOwnership(simulation, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Cannot advance another user simulation.',
      });
    }

    if (simulation.status !== 'running') {
      return res.status(400).json({
        success: false,
        message: `Cannot advance month: Simulation is currently in '${simulation.status}' status. It must be 'running'.`,
      });
    }

    // Protection against rapid duplicate requests (idempotency window)
    if (
      process.env.NODE_ENV !== 'test' &&
      simulation.lastAdvancedAt &&
      Date.now() - new Date(simulation.lastAdvancedAt).getTime() < 1000
    ) {
      return res.status(429).json({
        success: false,
        message: 'Please wait a moment before advancing to the next month.',
      });
    }

    const currentMonth = simulation.currentMonth;

    // Check if this month has already been archived in monthlyRecords
    const alreadyProcessed = simulation.monthlyRecords.some((r) => r.month === currentMonth);
    if (alreadyProcessed) {
      return res.status(400).json({
        success: false,
        message: `Month ${currentMonth} has already been closed.`,
      });
    }

    // 1. Gather all transactions in currentMonth
    const transactions = await FinancialTransaction.find({
      simulation: simulation._id,
      month: currentMonth,
    });

    const monthIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const monthExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const monthSavings = calculateMonthlySavings(monthIncome, monthExpenses);
    const savingsRate = calculateSavingsRate(monthSavings, monthIncome);

    // Calculate opening balance for this month
    const prevClosingBalance =
      simulation.monthlyRecords.length > 0
        ? simulation.monthlyRecords[simulation.monthlyRecords.length - 1].closingBalance
        : 5000;

    const closingBalance = simulation.virtualCash;

    // Record monthly snapshot
    simulation.monthlyRecords.push({
      month: currentMonth,
      openingBalance: prevClosingBalance,
      income: monthIncome,
      expenses: monthExpenses,
      savings: monthSavings,
      closingBalance,
      savingsRate,
      processedAt: new Date(),
    });

    // Award knowledge points (+50 base, +50 bonus if savings rate >= 20%)
    let pointsAwarded = 50;
    if (savingsRate >= 20) pointsAwarded += 50;

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: pointsAwarded } });

    // Transition to completed if final month reached
    if (currentMonth >= simulation.maxMonths) {
      simulation.status = 'completed';
      simulation.lastAdvancedAt = new Date();
      await simulation.save();

      return res.status(200).json({
        success: true,
        message: `Congratulations! You have completed all ${simulation.maxMonths} months of your financial journey!`,
        data: {
          advancedFromMonth: currentMonth,
          isCompleted: true,
          monthlySummary: {
            income: monthIncome,
            expenses: monthExpenses,
            savings: monthSavings,
            savingsRate,
            pointsAwarded,
          },
          simulation,
        },
      });
    }

    // Advance month counter
    const nextMonth = currentMonth + 1;
    simulation.currentMonth = nextMonth;
    simulation.lastAdvancedAt = new Date();

    // Deposit next month base stipend automatically
    await FinancialTransaction.create({
      simulation: simulation._id,
      user: req.user._id,
      month: nextMonth,
      type: 'income',
      category: 'stipend',
      isEssential: true,
      amount: simulation.baseMonthlyIncome,
      description: `Month ${nextMonth} Monthly Student Stipend`,
    });

    simulation.virtualCash += simulation.baseMonthlyIncome;
    await User.findByIdAndUpdate(req.user._id, { $inc: { virtualCash: simulation.baseMonthlyIncome } });

    await simulation.save();

    return res.status(200).json({
      success: true,
      message: `Successfully advanced to Month ${nextMonth}. Received ₹${simulation.baseMonthlyIncome} virtual stipend!`,
      data: {
        advancedFromMonth: currentMonth,
        currentMonth: nextMonth,
        monthlySummary: {
          income: monthIncome,
          expenses: monthExpenses,
          savings: monthSavings,
          savingsRate,
          pointsAwarded,
        },
        simulation,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const addIncome = async (req, res, next) => {
  try {
    const { amount, category, description } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Income amount must be greater than zero.',
      });
    }

    if (!category || !INCOME_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid income category. Allowed categories: [${INCOME_CATEGORIES.join(', ')}]`,
      });
    }

    const simulation = await Simulation.findById(req.params.id);
    if (!simulation) {
      return res.status(404).json({ success: false, message: 'Simulation not found.' });
    }

    if (!verifyOwnership(simulation, req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot mutate another user simulation.' });
    }

    if (simulation.status !== 'running') {
      return res.status(400).json({
        success: false,
        message: 'Income can only be recorded when simulation is in running status.',
      });
    }

    const parsedAmount = Number(Number(amount).toFixed(2));

    const transaction = await FinancialTransaction.create({
      simulation: simulation._id,
      user: req.user._id,
      month: simulation.currentMonth,
      type: 'income',
      category,
      amount: parsedAmount,
      description: description?.trim() || `${category} income`,
    });

    simulation.virtualCash += parsedAmount;
    await simulation.save();
    await User.findByIdAndUpdate(req.user._id, { $inc: { virtualCash: parsedAmount } });

    return res.status(201).json({
      success: true,
      message: `Successfully recorded virtual income of ₹${parsedAmount}.`,
      data: {
        transaction,
        virtualCash: simulation.virtualCash,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const addExpense = async (req, res, next) => {
  try {
    const { amount, category, description, isEssential } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Expense amount must be greater than zero.',
      });
    }

    if (!category || !EXPENSE_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid expense category. Allowed categories: [${EXPENSE_CATEGORIES.join(', ')}]`,
      });
    }

    const simulation = await Simulation.findById(req.params.id);
    if (!simulation) {
      return res.status(404).json({ success: false, message: 'Simulation not found.' });
    }

    if (!verifyOwnership(simulation, req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot mutate another user simulation.' });
    }

    if (simulation.status !== 'running') {
      return res.status(400).json({
        success: false,
        message: 'Expenses can only be recorded when simulation is in running status.',
      });
    }

    const parsedAmount = Number(Number(amount).toFixed(2));

    // Negative balance prevention rule:
    if (simulation.virtualCash < parsedAmount) {
      return res.status(400).json({
        success: false,
        code: 'INSUFFICIENT_VIRTUAL_FUNDS',
        message: `Insufficient virtual cash: Your balance is ₹${simulation.virtualCash.toLocaleString('en-IN')}, but expense is ₹${parsedAmount.toLocaleString('en-IN')}. Reduce discretionary spending or prioritize essential items!`,
      });
    }

    // Determine essential status
    const essential = isEssential !== undefined ? Boolean(isEssential) : ['food', 'educationSupplies', 'utilities'].includes(category);

    const transaction = await FinancialTransaction.create({
      simulation: simulation._id,
      user: req.user._id,
      month: simulation.currentMonth,
      type: 'expense',
      category,
      isEssential: essential,
      amount: parsedAmount,
      description: description?.trim() || `${category} expense`,
    });

    simulation.virtualCash -= parsedAmount;
    await simulation.save();
    await User.findByIdAndUpdate(req.user._id, { $inc: { virtualCash: -parsedAmount } });

    // Calculate budget status for this category
    const categoryTransactions = await FinancialTransaction.find({
      simulation: simulation._id,
      month: simulation.currentMonth,
      type: 'expense',
      category,
    });
    const totalSpentInCategory = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
    const categoryBudget = simulation.budget[category] || 0;
    const isOverBudget = categoryBudget > 0 && totalSpentInCategory > categoryBudget;

    return res.status(201).json({
      success: true,
      message: `Successfully recorded virtual expense of ₹${parsedAmount}.`,
      data: {
        transaction,
        virtualCash: simulation.virtualCash,
        budgetAlert: isOverBudget
          ? `Warning: You have spent ₹${totalSpentInCategory} in ${category}, which exceeds your planned budget limit of ₹${categoryBudget}.`
          : null,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateBudget = async (req, res, next) => {
  try {
    const simulation = await Simulation.findById(req.params.id);

    if (!simulation) {
      return res.status(404).json({ success: false, message: 'Simulation not found.' });
    }

    if (!verifyOwnership(simulation, req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot update budget for another user simulation.' });
    }

    if (simulation.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify budget of a completed simulation.',
      });
    }

    const { food, educationSupplies, transport, personalCare, entertainment, savings } = req.body;
    const currentBudget = simulation.budget || {};

    const validateCategoryAmount = (val, currentVal) => {
      if (val === undefined) return currentVal;
      const num = Number(val);
      if (isNaN(num) || num < 0) {
        throw new Error('Budget limits must be non-negative numbers.');
      }
      return Number(num.toFixed(2));
    };

    try {
      simulation.budget = {
        food: validateCategoryAmount(food, currentBudget.food ?? 1000),
        educationSupplies: validateCategoryAmount(educationSupplies, currentBudget.educationSupplies ?? 500),
        transport: validateCategoryAmount(transport, currentBudget.transport ?? 300),
        personalCare: validateCategoryAmount(personalCare, currentBudget.personalCare ?? 400),
        entertainment: validateCategoryAmount(entertainment, currentBudget.entertainment ?? 300),
        savings: validateCategoryAmount(savings, currentBudget.savings ?? 500),
      };
    } catch (valErr) {
      return res.status(400).json({ success: false, message: valErr.message });
    }

    await simulation.save();

    return res.status(200).json({
      success: true,
      message: 'Monthly budget updated successfully.',
      data: { budget: simulation.budget },
    });
  } catch (err) {
    next(err);
  }
};

export const getSimulationSummary = async (req, res, next) => {
  try {
    const simulation = await Simulation.findById(req.params.id);

    if (!simulation) {
      return res.status(404).json({ success: false, message: 'Simulation not found.' });
    }

    if (!verifyOwnership(simulation, req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot access another user summary.' });
    }

    // Get all transactions for current month
    const currentMonthTransactions = await FinancialTransaction.find({
      simulation: simulation._id,
      month: simulation.currentMonth,
    }).sort({ createdAt: -1 });

    const totalIncomeThisMonth = currentMonthTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpensesThisMonth = currentMonthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const essentialExpensesThisMonth = currentMonthTransactions
      .filter((t) => t.type === 'expense' && t.isEssential)
      .reduce((sum, t) => sum + t.amount, 0);

    const netSavingsThisMonth = calculateMonthlySavings(totalIncomeThisMonth, totalExpensesThisMonth);
    const savingsRateThisMonth = calculateSavingsRate(netSavingsThisMonth, totalIncomeThisMonth);

    // Compute category budget utilization
    const categorySpending = {};
    let overBudgetCategoriesCount = 0;

    for (const cat of EXPENSE_CATEGORIES) {
      const spent = currentMonthTransactions
        .filter((t) => t.type === 'expense' && t.category === cat)
        .reduce((sum, t) => sum + t.amount, 0);

      const limit = simulation.budget[cat] || 0;
      if (limit > 0 && spent > limit) {
        overBudgetCategoriesCount++;
      }

      categorySpending[cat] = {
        spent,
        limit,
        remaining: Math.max(0, limit - spent),
        percentUsed: limit > 0 ? Number(((spent / limit) * 100).toFixed(1)) : 0,
      };
    }

    const emergencyFundRatio = calculateEmergencyFundRatio(simulation.virtualCash, essentialExpensesThisMonth);
    const healthScore = calculateFinancialHealthScore({
      savingsRate: savingsRateThisMonth,
      emergencyFundRatio,
      overBudgetCategoriesCount,
    });

    return res.status(200).json({
      success: true,
      data: {
        simulationId: simulation._id,
        currentMonth: simulation.currentMonth,
        maxMonths: simulation.maxMonths,
        status: simulation.status,
        virtualCash: simulation.virtualCash,
        currentMonthMetrics: {
          income: totalIncomeThisMonth,
          expenses: totalExpensesThisMonth,
          essentialExpenses: essentialExpensesThisMonth,
          netSavings: netSavingsThisMonth,
          savingsRate: savingsRateThisMonth,
        },
        categorySpending,
        financialHealth: {
          score: healthScore,
          emergencyFundRatio,
          emergencyFundTarget: simulation.emergencyFundTarget,
          isEmergencyTargetMet: simulation.virtualCash >= simulation.emergencyFundTarget,
          overBudgetCategoriesCount,
        },
        monthlyRecords: simulation.monthlyRecords,
        recentTransactions: currentMonthTransactions.slice(0, 10),
      },
    });
  } catch (err) {
    next(err);
  }
};
