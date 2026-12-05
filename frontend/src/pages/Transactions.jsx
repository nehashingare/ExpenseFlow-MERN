import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import api, { errorMessage } from "../services/api";
import { money, dateLabel } from "../utils/format";

export default function Transactions({ refreshKey, onAdd, onEdit, onChanged }) {
  const [items, setItems] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    category: "",
    startDate: "",
    endDate: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(t);
  }, [filters.search]);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    api
      .get("/transactions", {
        params: Object.fromEntries(
          Object.entries({ ...filters, search: debouncedSearch }).filter(
            ([, v]) => v,
          ),
        ),
      })
      .then((r) => alive && setItems(r.data.data))
      .catch((e) => alive && setError(errorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [
    refreshKey,
    debouncedSearch,
    filters.type,
    filters.category,
    filters.startDate,
    filters.endDate,
  ]);
  const remove = async (id) => {
    if (!window.confirm("Delete this transaction? This cannot be undone."))
      return;
    try {
      await api.delete(`/transactions/${id}`);
      onChanged();
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  const update = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  const categories = [
    "Food & dining",
    "Transport",
    "Shopping",
    "Bills & utilities",
    "Health",
    "Entertainment",
    "Education",
    "Travel",
    "Salary",
    "Freelance",
    "Business",
    "Investment",
    "Gift",
    "Other",
  ];
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">YOUR MONEY MOVEMENTS</div>
          <h1>Transactions</h1>
          <p className="page-subtitle">
            Every inflow and outflow, all in one place.
          </p>
        </div>
        <button className="btn btn-primary" onClick={onAdd}>
          <Plus size={17} /> Add transaction
        </button>
      </div>
      {error && <div className="notice error-notice">{error}</div>}
      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search transactions…"
              value={filters.search}
              onChange={(e) => update("search", e.target.value)}
            />
            {filters.search && (
              <button
                className="bare-button"
                onClick={() => update("search", "")}
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            className={`btn btn-outline ${showFilters ? "filter-on" : ""}`}
            onClick={() => setShowFilters((v) => !v)}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
        {showFilters && (
          <div className="filter-row">
            <select
              value={filters.type}
              onChange={(e) => update("type", e.target.value)}
            >
              <option value="">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select
              value={filters.category}
              onChange={(e) => update("category", e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <label>
              From
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => update("startDate", e.target.value)}
              />
            </label>
            <label>
              To
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => update("endDate", e.target.value)}
              />
            </label>
            <button
              className="text-button"
              onClick={() =>
                setFilters({
                  search: "",
                  type: "",
                  category: "",
                  startDate: "",
                  endDate: "",
                })
              }
            >
              Clear all
            </button>
          </div>
        )}
        <div className="table-meta">
          <strong>All transactions</strong>
          <span>{items.length} records</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>TYPE</th>
                <th className="align-right">AMOUNT</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((t) => (
                <tr key={t._id}>
                  <td>
                    <div className="transaction-name">
                      <div className={`activity-icon ${t.type}`}>
                        {t.type === "income" ? (
                          <ArrowDownLeft size={16} />
                        ) : (
                          <ArrowUpRight size={16} />
                        )}
                      </div>
                      <div>
                        <strong>{t.title}</strong>
                        {t.description && <small>{t.description}</small>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="category-chip">{t.category}</span>
                  </td>
                  <td className="muted-cell">{dateLabel(t.date)}</td>
                  <td>
                    <span className={`type-label ${t.type}`}>{t.type}</span>
                  </td>
                  <td className={`amount-cell align-right ${t.type}`}>
                    {t.type === "income" ? "+" : "−"}
                    {money(t.amount)}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button title="Edit" onClick={() => onEdit(t)}>
                        <Pencil size={15} />
                      </button>
                      <button title="Delete" onClick={() => remove(t._id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && !items.length && (
                <tr>
                  <td colSpan="6">
                    <div className="table-empty">
                      <div className="empty-symbol">
                        <Search size={22} />
                      </div>
                      <strong>No matching transactions</strong>
                      <span>
                        Try changing your filters or add a new record.
                      </span>
                      <button
                        className="btn btn-primary btn-small"
                        onClick={onAdd}
                      >
                        <Plus size={15} /> Add transaction
                      </button>
                    </div>
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan="6" className="loading-cell">
                    Loading transactions…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
