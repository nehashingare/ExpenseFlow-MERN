
const router = require("express").Router();
const c = require("../controllers/analyticsController");
const { protect } = require("../middleware/authMiddleware");

// All analytics endpoints require login
router.use(protect);

router.get("/summary", c.summary);
router.get("/monthly", c.monthly);
router.get("/categories", c.categories);

module.exports = router;
