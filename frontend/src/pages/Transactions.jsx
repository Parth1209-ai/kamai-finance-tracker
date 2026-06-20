import React, { useEffect, useState } from "react";
import api from "../api.js";

const emptyForm = { type: "expense", category: "Other", amount: "", note: "", date: "" };

const formatCurrency = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    const { data } = await api.get("/transactions");
    setTransactions(data.transactions);
    setCategories(data.categories);
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      amount: parseFloat(form.amount),
      date: form.date ? new Date(form.date).toISOString() : new Date().toISOString(),
    };

    if (editingId) {
      await api.put(`/transactions/${editingId}`, payload);
    } else {
      await api.post("/transactions", payload);
    }

    setForm(emptyForm);
    setEditingId(null);
    load();
  };

  const handleEdit = (tx) => {
    setEditingId(tx.id);
    setForm({
      type: tx.type,
      category: tx.category,
      amount: tx.amount,
      note: tx.note,
      date: tx.date.slice(0, 10),
    });
  };

  const handleDelete = async (id) => {
    await api.delete(`/transactions/${id}`);
    load();
  };

  return (
    <div className="container">
      <div className="card">
        <h3>{editingId ? "Edit Transaction" : "Add Transaction"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="charts-grid">
            <div>
              <label>Type</label>
              <select name="type" value={form.type} onChange={handleChange}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div>
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="charts-grid">
            <div>
              <label>Amount (₹)</label>
              <input type="number" name="amount" value={form.amount} onChange={handleChange} min="0" step="0.01" required />
            </div>
            <div>
              <label>Date</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label>Note</label>
            <input name="note" value={form.note} onChange={handleChange} placeholder="Optional" />
          </div>
          <button className="primary" type="submit">
            {editingId ? "Save Changes" : "Add Transaction"}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Recent Transactions</h3>
        {transactions.length === 0 && <p className="tx-meta">No transactions yet — add your first one above.</p>}
        {transactions.map((tx) => (
          <div className="tx-row" key={tx.id}>
            <div>
              <div>{tx.category}{tx.note ? ` — ${tx.note}` : ""}</div>
              <div className="tx-meta">{new Date(tx.date).toLocaleDateString()}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <span className={`tx-amount ${tx.type}`}>
                {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
              </span>
              <span className="tx-actions">
                <button onClick={() => handleEdit(tx)}>Edit</button>
                <button onClick={() => handleDelete(tx.id)}>Delete</button>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
