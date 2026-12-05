const router = require("express").Router();
const c = require("../controllers/transactionController");
const { protect } = require("../middleware/authMiddleware");

// All transaction routes require login
router.use(protect);

router.route("/").get(c.listTransactions).post(c.createTransaction);

router
  .route("/:id")
  .get(c.getTransaction)
  .put(c.updateTransaction)
  .delete(c.deleteTransaction);

module.exports = router;
