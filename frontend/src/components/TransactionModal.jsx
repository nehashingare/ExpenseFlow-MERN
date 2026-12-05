import { useEffect, useState } from "react";
import Modal from "./Modal";
import { today } from "../utils/format";

const expenseCategories = [
  "Food & dining",
  "Transport",
  "Shopping",
  "Bills & utilities",
  "Health",
  "Entertainment",
  "Education",
  "Travel",
  "Other",
];
const incomeCategories = [
  "Salary",
  "Freelance",
  "Business",
  "Investment",
  "Gift",
  "Other",
];

export default function TransactionModal({ initial, onClose, onSave, saving }) {
  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food & dining",
    description: "",
    date: today(),
  });
  const [error, setError] = useState("");
  useEffect(() => {
    if (initial)
      setForm({
        title: initial.title,
        amount: initial.amount,
        type: initial.type,
        category: initial.category,
        description: initial.description || "",
        date: new Date(initial.date).toISOString().slice(0, 10),
      });
  }, [initial]);
  const change = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (
      !form.title.trim() ||
      !form.category ||
      Number(form.amount) <= 0 ||
      !form.date
    )
      return setError(
        "Please complete all required fields with a positive amount.",
      );
    try {
      await onSave({ ...form, amount: Number(form.amount) });
    } catch (err) {
      setError(err);
    }
  };
  const categories =
    form.type === "income" ? incomeCategories : expenseCategories;
  return (
    <Modal
      title={initial ? "Edit transaction" : "Add a transaction"}
      onClose={onClose}
    >
      <form className="form-stack" onSubmit={submit}>
        <div className="type-switch">
          <button
            type="button"
            className={form.type === "expense" ? "selected expense" : " "}
            onClick={() => {
              change("type", "expense");
              change("category", "Food & dining");
            }}
          >
            Expense
          </button>
          <button
            type="button"
            className={form.type === "income" ? "selected income" : " "}
            onClick={() => {
              change("type", "income");
              change("category", "Salary");
            }}
          >
            Income
          </button>
        </div>
        <label>
          Transaction name
          <input
            autoFocus
            maxLength="80"
            placeholder="e.g. Monthly groceries"
            value={form.title}
            onChange={(e) => change("title", e.target.value)}
            required
          />
        </label>
        <div className="form-grid">
          <label>
            Amount (₹)
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => change("amount", e.target.value)}
              required
            />
          </label>
          <label>
            Date
            <input
              type="date"
              value={form.date}
              onChange={(e) => change("date", e.target.value)}
              required
            />
          </label>
        </div>
        <label>
          Category
          <select
            value={form.category}
            onChange={(e) => change("category", e.target.value)}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Note <span className="optional">Optional</span>
          <textarea
            rows="3"
            maxLength="240"
            placeholder="Add a little context…"
            value={form.description}
            onChange={(e) => change("description", e.target.value)}
          />
        </label>
        {error && <div className="inline-error">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : initial ? "Save changes" : "Add transaction"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
