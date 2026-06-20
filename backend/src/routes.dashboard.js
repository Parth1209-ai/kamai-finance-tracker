import { Router } from "express";
import { db } from "./db.js";
import { requireAuth } from "./auth.js";

const router = Router();
router.use(requireAuth);

// GET /api/dashboard/summary — totals, category breakdown, monthly trend
router.get("/summary", (req, res) => {
  const txs = db.data.transactions.filter((t) => t.userId === req.userId);

  const totalIncome = txs
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = txs
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const byCategory = {};
  for (const t of txs.filter((t) => t.type === "expense")) {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  }
  const categoryBreakdown = Object.entries(byCategory).map(([category, amount]) => ({
    category,
    amount,
  }));

  const byMonth = {};
  for (const t of txs) {
    const month = t.date.slice(0, 7); // "YYYY-MM"
    if (!byMonth[month]) byMonth[month] = { month, income: 0, expense: 0 };
    byMonth[month][t.type] += t.amount;
  }
  const monthlyTrend = Object.values(byMonth).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  res.json({
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    categoryBreakdown,
    monthlyTrend,
  });
});

export default router;
