
const router = require("express").Router();

const {
  getUsers,
  getAdminStats,
  deleteUser,
} = require("../controllers/adminController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

// Every admin endpoint requires login AND admin role
router.use(protect, adminOnly);

router.get("/stats", getAdminStats);
router.get("/users", getUsers);
router.delete("/users/:id", deleteUser);

module.exports = router;
