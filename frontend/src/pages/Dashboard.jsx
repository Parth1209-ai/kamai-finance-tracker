import React, { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from "recharts";
import api from "../api.js";

const COLORS = ["#4338ca", "#16a34a", "#dc2626", "#f59e0b", "#0ea5e9", "#a855f7", "#ec4899", "#14b8a6", "#84cc16", "#6b7280"];

const formatCurrency = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard/summary").then(({ data }) => {
      setSummary(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="container">Loading...</div>;
  if (!summary) return <div className="container">Could not load dashboard.</div>;

  const { totalIncome, totalExpense, balance, categoryBreakdown, monthlyTrend } = summary;

  return (
    <div className="container">
      <div className="summary-grid">
        <div className="card">
          <div className="label">Total Income</div>
          <div className="value income">{formatCurrency(totalIncome)}</div>
        </div>
        <div className="card">
          <div className="label">Total Expenses</div>
          <div className="value expense">{formatCurrency(totalExpense)}</div>
        </div>
        <div className="card">
          <div className="label">Net Balance</div>
          <div className="value">{formatCurrency(balance)}</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card">
          <h3>Spending by Category</h3>
          {categoryBreakdown.length === 0 ? (
            <p className="tx-meta">No expenses logged yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {categoryBreakdown.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3>Income vs Expense Trend</h3>
          {monthlyTrend.length === 0 ? (
            <p className="tx-meta">No transactions yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#16a34a" strokeWidth={2} />
                <Line type="monotone" dataKey="expense" stroke="#dc2626" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
