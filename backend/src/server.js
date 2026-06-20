import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes.auth.js";
import transactionRoutes from "./routes.transactions.js";
import dashboardRoutes from "./routes.dashboard.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "kamai-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Kamai backend running on http://localhost:${PORT}`);
});
