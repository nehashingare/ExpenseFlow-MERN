
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const asyncHandler = require("../utils/asyncHandler");

// Get all registered users
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select("-password")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: users.length,
    data: users,
  });
});

// Get overall application statistics
const getAdminStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalTransactions, totals] = await Promise.all([
    User.countDocuments(),
    Transaction.countDocuments(),
    Transaction.aggregate([
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const income =
    totals.find((item) => item._id === "income")?.total || 0;

  const expense =
    totals.find((item) => item._id === "expense")?.total || 0;

  res.json({
    success: true,
    data: {
      totalUsers,
      totalTransactions,
      totalIncome: income,
      totalExpense: expense,
    },
  });
});

// Delete a user and their associated data
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (String(req.user._id) === id) {
    return res.status(400).json({
      success: false,
      message: "You cannot delete your own admin account.",
    });
  }

  const user = await User.findById(id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  if (user.role === "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin accounts cannot be deleted here.",
    });
  }

  await Promise.all([
    Transaction.deleteMany({ user: user._id }),
    Budget.deleteMany({ user: user._id }),
  ]);

  await User.findByIdAndDelete(user._id);

  res.json({
    success: true,
    message: "User and associated data deleted successfully.",
  });
});

module.exports = {
  getUsers,
  getAdminStats,
  deleteUser,
};
