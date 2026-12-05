
const Transaction = require("../models/Transaction");
const asyncHandler = require("../utils/asyncHandler");

const summary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const rows = await Transaction.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ]);

  const totals = { income: 0, expense: 0 };

  rows.forEach((r) => {
    totals[r._id] = r.total;
  });

  const recent = await Transaction.find({ user: userId })
    .sort({ date: -1, createdAt: -1 })
    .limit(6);

  res.json({
    success: true,
    data: {
      totalIncome: totals.income,
      totalExpense: totals.expense,
      balance: totals.income - totals.expense,
      recent,
    },
  });
});

const monthly = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
  );

  const rows = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        date: { $gte: start },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const result = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1)
    );

    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    const label = d.toLocaleString("en", {
      month: "short",
      timeZone: "UTC",
    });

    const income =
      rows.find(
        (r) =>
          r._id.year === year &&
          r._id.month === month &&
          r._id.type === "income"
      )?.total || 0;

    const expense =
      rows.find(
        (r) =>
          r._id.year === year &&
          r._id.month === month &&
          r._id.type === "expense"
      )?.total || 0;

    result.push({ month: label, income, expense });
  }

  res.json({ success: true, data: result });
});

const categories = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
  );

  const end = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
  );

  const data = await Transaction.aggregate([
    {
      $match: {
        user: userId,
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
    { $sort: { total: -1 } },
  ]);

  res.json({
    success: true,
    data: data.map((x) => ({
      category: x._id,
      total: x.total,
    })),
  });
});

module.exports = { summary, monthly, categories };
