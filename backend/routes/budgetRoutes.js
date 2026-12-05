const router = require("express").Router();
const c = require("../controllers/budgetController");
const { protect } = require("../middleware/authMiddleware");

// Require login for every budget endpoint
router.use(protect);

router.route("/").get(c.listBudgets).post(c.createBudget);

router.route("/:id").put(c.updateBudget).delete(c.deleteBudget);

module.exports = router;
