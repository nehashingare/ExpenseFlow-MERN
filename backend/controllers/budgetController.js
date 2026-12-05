
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const asyncHandler = require("../utils/asyncHandler");

const listBudgets = asyncHandler(async (req, res) => {
  const now = new Date();
  const month = Number(req.query.month || now.getMonth() + 1);
  const year = Number(req.query.year || now.getFullYear());

  if (
    !Number.isInteger(month) || month < 1 || month > 12 ||
    !Number.isInteger(year) || year < 2000 || year > 2100
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid month and year.",
    });
  }

  // Fetch only the logged-in user's budgets
  const budgets = await Budget.find({
    user: req.user._id,
    month,
    year,
  }).sort({ category: 1 });

  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));

  // Calculate only this user's expenses
  const spend = await Transaction.aggregate([
    {
      $match: {
        user: req.user._id,
        type: "expense",
        date: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: "$category",
        total: { $sum: "$amount" },
      },
    },
  ]);

  const spentMap = Object.fromEntries(
    spend.map((x) => [x._id, x.total])
  );

  const data = budgets.map((b) => {
    const spent = spentMap[b.category] || 0;

    return {
      ...b.toObject(),
      spent,
      remaining: b.monthlyLimit - spent,
      percentage: Math.round((spent / b.monthlyLimit) * 100),
    };
  });

  res.json({ success: true, data });
});

const createBudget = asyncHandler(async (req, res) => {
  const { category, monthlyLimit, month, year } = req.body;

  if (
    !category?.trim() ||
    !Number.isFinite(Number(monthlyLimit)) ||
    Number(monthlyLimit) <= 0 ||
    !Number.isInteger(Number(month)) ||
    Number(month) < 1 ||
    Number(month) > 12 ||
    !Number.isInteger(Number(year)) ||
    Number(year) < 2000 ||
    Number(year) > 2100
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a category, positive limit, valid month and year.",
    });
  }

  const budget = await Budget.create({
    user: req.user._id,
    category: category.trim(),
    monthlyLimit: Number(monthlyLimit),
    month: Number(month),
    year: Number(year),
  });

  res.status(201).json({ success: true, data: budget });
});

const updateBudget = asyncHandler(async (req, res) => {
  const updates = {};

  ["category", "monthlyLimit", "month", "year"].forEach((key) => {
    if (req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  });

  if (
    updates.category !== undefined &&
    (typeof updates.category !== "string" || !updates.category.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Category cannot be empty.",
    });
  }

  if (
    updates.monthlyLimit !== undefined &&
    (!Number.isFinite(Number(updates.monthlyLimit)) ||
      Number(updates.monthlyLimit) <= 0)
  ) {
    return res.status(400).json({
      success: false,
      message: "Monthly limit must be greater than zero.",
    });
  }

  if (updates.month !== undefined) {
    updates.month = Number(updates.month);
  }

  if (updates.year !== undefined) {
    updates.year = Number(updates.year);
  }

  if (updates.month !== undefined &&
      (!Number.isInteger(updates.month) || updates.month < 1 || updates.month > 12)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid month.",
    });
  }

  if (updates.year !== undefined &&
      (!Number.isInteger(updates.year) || updates.year < 2000 || updates.year > 2100)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid year.",
    });
  }

  if (updates.category !== undefined) {
    updates.category = updates.category.trim();
  }

  if (updates.monthlyLimit !== undefined) {
    updates.monthlyLimit = Number(updates.monthlyLimit);
  }

  const budget = await Budget.findOneAndUpdate(
    {
      _id: req.params.id,
      user: req.user._id,
    },
    updates,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!budget) {
    return res.status(404).json({
      success: false,
      message: "Budget not found",
    });
  }

  res.json({ success: true, data: budget });
});

const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!budget) {
    return res.status(404).json({
      success: false,
      message: "Budget not found",
    });
  }

  res.json({ success: true, message: "Budget deleted" });
});

module.exports = {
  listBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
};
