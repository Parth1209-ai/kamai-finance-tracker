import { Router } from "express";
import { v4 as uuid } from "uuid";
import { db } from "./db.js";
import { requireAuth } from "./auth.js";

const router = Router();
router.use(requireAuth);

const CATEGORIES = [
  "Food", "Transport", "Housing", "Utilities", "Entertainment",
  "Health", "Shopping", "Salary", "Freelance", "Other",
];

// GET /api/transactions — list current user's transactions
router.get("/", (req, res) => {
  const transactions = db.data.transactions
    .filter((t) => t.userId === req.userId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json({ transactions, categories: CATEGORIES });
});

// POST /api/transactions — create a new transaction
router.post("/", async (req, res) => {
  const { type, category, amount, note, date } = req.body;

  if (!["income", "expense"].includes(type)) {
    return res.status(400).json({ error: "type must be 'income' or 'expense'" });
  }
  if (typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ error: "amount must be a positive number" });
  }

  const transaction = {
    id: uuid(),
    userId: req.userId,
    type,
    category: category || "Other",
    amount,
    note: note || "",
    date: date || new Date().toISOString(),
  };

  db.data.transactions.push(transaction);
  await db.write();
  res.status(201).json({ transaction });
});

// PUT /api/transactions/:id — update a transaction
router.put("/:id", async (req, res) => {
  const tx = db.data.transactions.find(
    (t) => t.id === req.params.id && t.userId === req.userId
  );
  if (!tx) return res.status(404).json({ error: "Transaction not found" });

  const { type, category, amount, note, date } = req.body;
  if (type) tx.type = type;
  if (category) tx.category = category;
  if (amount !== undefined) tx.amount = amount;
  if (note !== undefined) tx.note = note;
  if (date) tx.date = date;

  await db.write();
  res.json({ transaction: tx });
});

// DELETE /api/transactions/:id
router.delete("/:id", async (req, res) => {
  const before = db.data.transactions.length;
  db.data.transactions = db.data.transactions.filter(
    (t) => !(t.id === req.params.id && t.userId === req.userId)
  );
  if (db.data.transactions.length === before) {
    return res.status(404).json({ error: "Transaction not found" });
  }
  await db.write();
  res.status(204).send();
});

export default router;
