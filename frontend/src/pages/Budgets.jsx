import { useEffect, useState } from "react";
import { Plus, WalletCards, Pencil, Trash2, AlertTriangle } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { money } from "../utils/format";
import Modal from "../components/Modal";

const categories = [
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
const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export default function Budgets({ refreshKey, onChanged }) {
  const now = new Date(),
    [items, setItems] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const [month, setMonth] = useState(now.getMonth() + 1),
    [year, setYear] = useState(now.getFullYear());
  const [modal, setModal] = useState(false),
    [editing, setEditing] = useState(null),
    [form, setForm] = useState({ category: categories[0], monthlyLimit: "" }),
    [saving, setSaving] = useState(false),
    [modalError, setModalError] = useState("");
  const load = () => {
    setLoading(true);
    setError("");
    api
      .get("/budgets", { params: { month, year } })
      .then((r) => setItems(r.data.data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, [refreshKey, month, year]);
  const open = (item = null) => {
    setEditing(item);
    setModalError("");
    setForm(
      item
        ? { category: item.category, monthlyLimit: item.monthlyLimit }
        : { category: categories[0], monthlyLimit: "" },
    );
    setModal(true);
  };
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      const payload = {
        ...form,
        monthlyLimit: Number(form.monthlyLimit),
        month: Number(month),
        year: Number(year),
      };
      if (editing) await api.put(`/budgets/${editing._id}`, payload);
      else await api.post("/budgets", payload);
      setModal(false);
      load();
      onChanged();
    } catch (err) {
      setModalError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };
  const remove = async (id) => {
    if (!window.confirm("Delete this budget?")) return;
    try {
      await api.delete(`/budgets/${id}`);
      load();
      onChanged();
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  const totalLimit = items.reduce((s, b) => s + b.monthlyLimit, 0),
    totalSpent = items.reduce((s, b) => s + b.spent, 0);
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">PLAN WITH INTENTION</div>
          <h1>Monthly budgets</h1>
          <p className="page-subtitle">
            Set a limit for the categories that matter to you.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => open()}>
          <Plus size={17} /> Create budget
        </button>
      </div>
      {error && <div className="notice error-notice">{error}</div>}
      <div className="budget-controls">
        <div className="month-picker">
          <WalletCards size={17} />
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {monthNames.map((m, i) => (
              <option value={i + 1} key={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {[
              now.getFullYear() - 1,
              now.getFullYear(),
              now.getFullYear() + 1,
            ].map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </div>
        <span className="muted-cell">
          Budgets are tracked against expenses in the selected month.
        </span>
      </div>
      <div className="budget-summary-grid">
        <div className="panel budget-summary">
          <span>Total planned</span>
          <strong>{money(totalLimit)}</strong>
          <small>
            Across {items.length}{" "}
            {items.length === 1 ? "category" : "categories"}
          </small>
        </div>
        <div className="panel budget-summary">
          <span>Spent so far</span>
          <strong>{money(totalSpent)}</strong>
          <small>
            {totalLimit
              ? `${Math.round((totalSpent / totalLimit) * 100)}% of planned budget`
              : "Create a budget to get started"}
          </small>
        </div>
        <div className="panel budget-summary">
          <span>Available</span>
          <strong className={totalLimit - totalSpent < 0 ? "negative" : ""}>
            {money(totalLimit - totalSpent)}
          </strong>
          <small>Planned amount minus spending</small>
        </div>
      </div>
      {loading ? (
        <div className="panel loading-panel">Loading budgets…</div>
      ) : items.length ? (
        <div className="budget-grid">
          {items.map((b) => {
            const pct = Math.min(100, Math.max(0, b.percentage));
            const over = b.spent > b.monthlyLimit;
            return (
              <article className="panel budget-card" key={b._id}>
                <div className="budget-card-head">
                  <div className="budget-category-icon">
                    <WalletCards size={18} />
                  </div>
                  <div className="budget-card-actions">
                    <button onClick={() => open(b)} title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(b._id)} title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <h3>{b.category}</h3>
                <div className="budget-amount-line">
                  <strong>{money(b.spent)}</strong>
                  <span>of {money(b.monthlyLimit)}</span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${over ? "over" : ""}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="budget-foot">
                  <span>
                    {over ? (
                      <>
                        <AlertTriangle size={13} /> Over by{" "}
                        {money(b.spent - b.monthlyLimit)}
                      </>
                    ) : (
                      `${Math.round(b.percentage)}% used`
                    )}
                  </span>
                  <strong className={over ? "negative" : ""}>
                    {money(b.remaining)} left
                  </strong>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="panel budget-empty">
          <div className="empty-symbol">
            <WalletCards size={24} />
          </div>
          <h3>No budgets for {monthNames[month - 1]}</h3>
          <p>
            Create a category budget to see how your spending compares with your
            plan.
          </p>
          <button className="btn btn-primary" onClick={() => open()}>
            <Plus size={16} /> Create first budget
          </button>
        </div>
      )}
      {modal && (
        <Modal
          title={editing ? "Edit budget" : "Create a budget"}
          onClose={() => setModal(false)}
        >
          <form className="form-stack" onSubmit={save}>
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Monthly limit (₹)
              <input
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 8000"
                value={form.monthlyLimit}
                onChange={(e) =>
                  setForm((f) => ({ ...f, monthlyLimit: e.target.value }))
                }
                required
              />
            </label>
            <div className="form-hint">
              For {monthNames[month - 1]} {year}
            </div>
            {modalError && <div className="inline-error">{modalError}</div>}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving
                  ? "Saving…"
                  : editing
                    ? "Save changes"
                    : "Create budget"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
