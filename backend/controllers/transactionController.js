
const Transaction = require("../models/Transaction");
const asyncHandler = require("../utils/asyncHandler");

const escapeRegex = (s) =>
  String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET all transactions belonging to logged-in user
const listTransactions = asyncHandler(async (req, res) => {
  const { type, category, search, startDate, endDate } = req.query;

  const filter = { user: req.user._id };

  if (type && ["income", "expense"].includes(type)) {
    filter.type = type;
  }

  if (category) filter.category = category;

  if (search) {
    filter.$or = [
      { title: { $regex: escapeRegex(search), $options: "i" } },
      { description: { $regex: escapeRegex(search), $options: "i" } },
    ];
  }

  if (startDate || endDate) {
    filter.date = {};

    if (startDate) {
      filter.date.$gte = new Date(`${startDate}T00:00:00.000Z`);
    }

    if (endDate) {
      filter.date.$lte = new Date(`${endDate}T23:59:59.999Z`);
    }
  }

  const transactions = await Transaction.find(filter)
    .sort({ date: -1, createdAt: -1 })
    .limit(500);

  res.json({
    success: true,
    count: transactions.length,
    data: transactions,
  });
});

// GET one transaction belonging to logged-in user
const getTransaction = asyncHandler(async (req, res) => {
  const item = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Transaction not found",
    });
  }

  res.json({ success: true, data: item });
});

// CREATE transaction for logged-in user
const createTransaction = asyncHandler(async (req, res) => {
  const { title, amount, type, category, description, date } = req.body;

  if (
    !title?.trim() ||
    !category?.trim() ||
    !["income", "expense"].includes(type) ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0 ||
    !date ||
    Number.isNaN(new Date(date).getTime())
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Enter a title, positive amount, valid type, category and date.",
    });
  }

  const item = await Transaction.create({
    user: req.user._id,
    title,
    amount: Number(amount),
    type,
    category,
    description,
    date,
  });

  res.status(201).json({ success: true, data: item });
});

// UPDATE only own transaction
const updateTransaction = asyncHandler(async (req, res) => {
  const allowed = [
    "title",
    "amount",
    "type",
    "category",
    "description",
    "date",
  ];

  const updates = {};

  allowed.forEach((key) => {
    if (req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  });

  if (
    updates.amount !== undefined &&
    (!Number.isFinite(Number(updates.amount)) ||
      Number(updates.amount) <= 0)
  ) {
    return res.status(400).json({
      success: false,
      message: "Amount must be greater than zero.",
    });
  }

  if (
    updates.type !== undefined &&
    !["income", "expense"].includes(updates.type)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid transaction type.",
    });
  }

  if (updates.title !== undefined && !updates.title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Title cannot be empty.",
    });
  }

  if (updates.category !== undefined && !updates.category.trim()) {
    return res.status(400).json({
      success: false,
      message: "Category cannot be empty.",
    });
  }

  if (
    updates.date !== undefined &&
    Number.isNaN(new Date(updates.date).getTime())
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid transaction date.",
    });
  }

  if (updates.amount !== undefined) {
    updates.amount = Number(updates.amount);
  }

  const item = await Transaction.findOneAndUpdate(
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

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Transaction not found",
    });
  }

  res.json({ success: true, data: item });
});

// DELETE only own transaction
const deleteTransaction = asyncHandler(async (req, res) => {
  const item = await Transaction.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Transaction not found",
    });
  }

  res.json({
    success: true,
    message: "Transaction deleted",
  });
});

module.exports = {
  listTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
