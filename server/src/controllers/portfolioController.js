import Portfolio from '../models/Portfolio.js';
import Trade from '../models/Trade.js';
import SavingsGoal from '../models/SavingsGoal.js';
import Simulation from '../models/Simulation.js';
import User from '../models/User.js';
import { DEFAULT_ASSETS } from '../utils/scenarioCatalog.js';

// Helper to verify portfolio ownership
const verifyPortfolioOwnership = (portfolio, user) => {
  return portfolio.user.toString() === user._id.toString() || user.role === 'admin';
};

export const getMyPortfolio = async (req, res, next) => {
  try {
    let portfolio = await Portfolio.findOne({ user: req.user._id });

    if (!portfolio) {
      // Find active simulation if any
      const activeSim = await Simulation.findOne({ user: req.user._id, status: { $in: ['running', 'draft'] } });

      portfolio = await Portfolio.create({
        user: req.user._id,
        simulation: activeSim?._id,
        holdings: [],
        totalInvested: 0,
        currentPortfolioValue: 0,
        totalRealizedProfitLoss: 0,
      });
    }

    portfolio.recalculate();
    await portfolio.save();

    return res.status(200).json({
      success: true,
      data: {
        portfolio,
        availableCatalogAssets: DEFAULT_ASSETS,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const addAsset = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);

    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (!verifyPortfolioOwnership(portfolio, req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot access another user portfolio.' });
    }

    const { assetSymbol, assetName, assetType, currentMarketPrice } = req.body;

    if (!assetSymbol || !assetName || !assetType || !currentMarketPrice) {
      return res.status(400).json({
        success: false,
        message: 'assetSymbol, assetName, assetType, and currentMarketPrice are required.',
      });
    }

    // Check if asset already exists in holdings
    const existing = portfolio.holdings.find((h) => h.assetSymbol === assetSymbol);
    if (existing) {
      existing.currentMarketPrice = Number(currentMarketPrice);
    } else {
      portfolio.holdings.push({
        assetSymbol,
        assetName,
        assetType,
        quantity: 0,
        averageBuyPrice: 0,
        currentMarketPrice: Number(currentMarketPrice),
        totalInvested: 0,
        currentValuation: 0,
      });
    }

    portfolio.recalculate();
    await portfolio.save();

    return res.status(201).json({
      success: true,
      message: `Asset ${assetSymbol} added to portfolio.`,
      data: { portfolio },
    });
  } catch (err) {
    next(err);
  }
};

export const executeTrade = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);

    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (!verifyPortfolioOwnership(portfolio, req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot trade in another user portfolio.' });
    }

    const { assetSymbol, tradeType, quantity, pricePerUnit } = req.body;

    if (!assetSymbol || !tradeType || !quantity || !pricePerUnit) {
      return res.status(400).json({
        success: false,
        message: 'assetSymbol, tradeType (BUY or SELL), quantity, and pricePerUnit are required.',
      });
    }

    const parsedQty = Number(quantity);
    const parsedPrice = Number(pricePerUnit);

    if (isNaN(parsedQty) || parsedQty <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be greater than zero.' });
    }

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ success: false, message: 'Price per unit must be greater than zero.' });
    }

    const totalTradeAmount = Number((parsedQty * parsedPrice).toFixed(2));
    const user = await User.findById(req.user._id);
    const linkedSimulation = portfolio.simulation ? await Simulation.findById(portfolio.simulation) : null;

    if (portfolio.simulation && !linkedSimulation) {
      return res.status(409).json({
        success: false,
        message: 'The portfolio simulation is no longer available.',
      });
    }

    // Find asset metadata from catalog or existing holding
    const catalogItem = DEFAULT_ASSETS.find((a) => a.assetSymbol === assetSymbol);
    let holding = portfolio.holdings.find((h) => h.assetSymbol === assetSymbol);

    if (tradeType.toUpperCase() === 'BUY') {
      // 1. Check sufficient virtual cash
      if (
        user.virtualCash < totalTradeAmount ||
        (linkedSimulation && linkedSimulation.virtualCash < totalTradeAmount)
      ) {
        return res.status(400).json({
          success: false,
          code: 'INSUFFICIENT_VIRTUAL_FUNDS',
          message: `Insufficient virtual cash. Available: ₹${Math.min(
            user.virtualCash,
            linkedSimulation?.virtualCash ?? user.virtualCash
          )}, Required: ₹${totalTradeAmount}.`,
        });
      }

      // Debit virtual cash from user
      user.virtualCash = Number((user.virtualCash - totalTradeAmount).toFixed(2));
      await user.save();

      // Also debit active simulation cash if linked
      if (linkedSimulation) {
        linkedSimulation.virtualCash = Number((linkedSimulation.virtualCash - totalTradeAmount).toFixed(2));
        await linkedSimulation.save();
      }

      // Update holding
      if (!holding) {
        portfolio.holdings.push({
          assetSymbol,
          assetName: catalogItem?.assetName || assetSymbol,
          assetType: catalogItem?.assetType || 'mutual_fund',
          quantity: parsedQty,
          averageBuyPrice: parsedPrice,
          currentMarketPrice: parsedPrice,
          totalInvested: totalTradeAmount,
          currentValuation: totalTradeAmount,
        });
      } else {
        const totalOldCost = holding.quantity * holding.averageBuyPrice;
        const totalNewCost = totalOldCost + totalTradeAmount;
        const newTotalQty = holding.quantity + parsedQty;

        holding.quantity = Number(newTotalQty.toFixed(4));
        holding.averageBuyPrice = Number((totalNewCost / newTotalQty).toFixed(2));
        holding.currentMarketPrice = parsedPrice;
      }

      // Log trade
      const trade = await Trade.create({
        portfolio: portfolio._id,
        user: req.user._id,
        simulation: portfolio.simulation,
        assetSymbol,
        assetName: catalogItem?.assetName || assetSymbol,
        tradeType: 'BUY',
        quantity: parsedQty,
        pricePerUnit: parsedPrice,
        totalAmount: totalTradeAmount,
        realizedProfitLoss: 0,
      });

      portfolio.recalculate();
      await portfolio.save();

      return res.status(201).json({
        success: true,
        message: `Successfully bought ${parsedQty} units of ${assetSymbol} for ₹${totalTradeAmount}.`,
        data: {
          trade,
          portfolio,
          remainingVirtualCash: user.virtualCash,
        },
      });
    } else if (tradeType.toUpperCase() === 'SELL') {
      // Check holding quantity
      if (!holding || holding.quantity < parsedQty) {
        return res.status(400).json({
          success: false,
          message: `Cannot sell ${parsedQty} units. You currently own ${holding ? holding.quantity : 0} units.`,
        });
      }

      const costBasis = parsedQty * holding.averageBuyPrice;
      const realizedProfitLoss = Number((totalTradeAmount - costBasis).toFixed(2));

      // Credit cash to user
      user.virtualCash = Number((user.virtualCash + totalTradeAmount).toFixed(2));
      await user.save();

      if (linkedSimulation) {
        linkedSimulation.virtualCash = Number((linkedSimulation.virtualCash + totalTradeAmount).toFixed(2));
        await linkedSimulation.save();
      }

      // Update holding quantity
      holding.quantity = Number((holding.quantity - parsedQty).toFixed(4));
      holding.currentMarketPrice = parsedPrice;
      portfolio.totalRealizedProfitLoss = Number(
        (portfolio.totalRealizedProfitLoss + realizedProfitLoss).toFixed(2)
      );

      // Log trade
      const trade = await Trade.create({
        portfolio: portfolio._id,
        user: req.user._id,
        simulation: portfolio.simulation,
        assetSymbol,
        assetName: holding.assetName,
        tradeType: 'SELL',
        quantity: parsedQty,
        pricePerUnit: parsedPrice,
        totalAmount: totalTradeAmount,
        realizedProfitLoss,
      });

      portfolio.recalculate();
      await portfolio.save();

      return res.status(201).json({
        success: true,
        message: `Successfully sold ${parsedQty} units of ${assetSymbol} for ₹${totalTradeAmount}. Realized P&L: ₹${realizedProfitLoss}.`,
        data: {
          trade,
          portfolio,
          remainingVirtualCash: user.virtualCash,
        },
      });
    } else {
      return res.status(400).json({ success: false, message: "tradeType must be either 'BUY' or 'SELL'." });
    }
  } catch (err) {
    next(err);
  }
};

export const getPortfolioHistory = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);

    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (!verifyPortfolioOwnership(portfolio, req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot access another user history.' });
    }

    const trades = await Trade.find({ portfolio: portfolio._id }).sort({ date: -1 });

    return res.status(200).json({
      success: true,
      data: {
        portfolioId: portfolio._id,
        totalInvested: portfolio.totalInvested,
        currentPortfolioValue: portfolio.currentPortfolioValue,
        totalRealizedProfitLoss: portfolio.totalRealizedProfitLoss,
        tradeCount: trades.length,
        trades,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createSavingsGoal = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);

    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (!verifyPortfolioOwnership(portfolio, req.user)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot create goals for another user.' });
    }

    const { title, targetAmount, targetMonth, category } = req.body;

    if (!title || !targetAmount) {
      return res.status(400).json({ success: false, message: 'Title and targetAmount are required.' });
    }

    const goal = await SavingsGoal.create({
      user: req.user._id,
      portfolio: portfolio._id,
      title: title.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: 0,
      targetMonth: targetMonth ? Number(targetMonth) : 6,
      category: category || 'education',
    });

    return res.status(201).json({
      success: true,
      message: `Savings goal '${goal.title}' created!`,
      data: { goal },
    });
  } catch (err) {
    next(err);
  }
};

export const updateSavingsGoal = async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({ success: false, message: 'Savings goal not found.' });
    }

    if (goal.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot modify another student goal.' });
    }

    const { amountToDeposit, title, targetAmount } = req.body;

    if (amountToDeposit !== undefined) {
      const deposit = Number(amountToDeposit);
      if (isNaN(deposit) || deposit <= 0) {
        return res.status(400).json({ success: false, message: 'Deposit amount must be greater than zero.' });
      }

      const user = await User.findById(req.user._id);
      if (user.virtualCash < deposit) {
        return res.status(400).json({
          success: false,
          code: 'INSUFFICIENT_VIRTUAL_FUNDS',
          message: `Insufficient virtual cash. Available: ₹${user.virtualCash}, Required: ₹${deposit}.`,
        });
      }

      const portfolio = goal.portfolio ? await Portfolio.findById(goal.portfolio) : null;
      const simulation = portfolio?.simulation ? await Simulation.findById(portfolio.simulation) : null;
      if (portfolio?.simulation && !simulation) {
        return res.status(409).json({
          success: false,
          message: 'The savings goal simulation is no longer available.',
        });
      }
      if (simulation && simulation.virtualCash < deposit) {
        return res.status(400).json({
          success: false,
          code: 'INSUFFICIENT_VIRTUAL_FUNDS',
          message: `Insufficient simulation cash. Available: ₹${simulation.virtualCash}, Required: ₹${deposit}.`,
        });
      }

      user.virtualCash = Number((user.virtualCash - deposit).toFixed(2));
      await user.save();
      if (simulation) {
        simulation.virtualCash = Number((simulation.virtualCash - deposit).toFixed(2));
        await simulation.save();
      }

      goal.currentAmount = Number((goal.currentAmount + deposit).toFixed(2));

      // Check if target achieved
      if (goal.currentAmount >= goal.targetAmount && !goal.isAchieved) {
        goal.isAchieved = true;
        goal.achievedAt = new Date();
        // Award 100 knowledge points for goal completion!
        await User.findByIdAndUpdate(req.user._id, { $inc: { points: 100 } });
      }
    }

    if (title !== undefined) goal.title = title.trim();
    if (targetAmount !== undefined && Number(targetAmount) > 0) goal.targetAmount = Number(targetAmount);

    await goal.save();

    const percentAchieved = Number(((goal.currentAmount / goal.targetAmount) * 100).toFixed(1));

    return res.status(200).json({
      success: true,
      message: goal.isAchieved
        ? `Congratulations! You achieved your savings goal: '${goal.title}'! +100 XP awarded.`
        : `Deposited virtual cash towards goal. Progress: ${percentAchieved}%.`,
      data: {
        goal,
        percentAchieved,
      },
    });
  } catch (err) {
    next(err);
  }
};
