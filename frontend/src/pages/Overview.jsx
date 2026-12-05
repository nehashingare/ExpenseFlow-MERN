import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Plus,
  ArrowRight,
  TrendingUp,
  CalendarDays,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api, { errorMessage } from "../services/api";
import { money, dateLabel } from "../utils/format";
import StatCard from "../components/StatCard";

export default function Overview({ refreshKey, setPage, openAdd }) {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    recent: [],
  });
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([api.get("/analytics/summary"), api.get("/analytics/monthly")])
      .then(([s, m]) => {
        if (alive) {
          setSummary(s.data.data);
          setMonthly(m.data.data);
          setError("");
        }
      })
      .catch((e) => alive && setError(errorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [refreshKey]);
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">YOUR MONEY, IN PERSPECTIVE</div>
          <h1>Good to see you.</h1>
          <p className="page-subtitle">
            Here’s what’s happening with your finances.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={17} /> Add transaction
        </button>
      </div>
      {error && (
        <div className="notice error-notice">
          {error} — check that the backend and MongoDB are running.
        </div>
      )}
      <div className="stats-grid">
        <StatCard
          label="Total balance"
          value={loading ? "—" : money(summary.balance)}
          icon={Wallet}
          tone="purple"
          note="Income minus expenses"
        />
        <StatCard
          label="Total income"
          value={loading ? "—" : money(summary.totalIncome)}
          icon={ArrowDownLeft}
          tone="green"
          note="All recorded income"
        />
        <StatCard
          label="Total expenses"
          value={loading ? "—" : money(summary.totalExpense)}
          icon={ArrowUpRight}
          tone="orange"
          note="All recorded expenses"
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Cash flow</h3>
              <p>Income and expenses over the last six months</p>
            </div>
            <span className="period-pill">
              <CalendarDays size={14} /> 6 months
            </span>
          </div>
          {monthly.some((m) => m.income || m.expense) ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthly}
                  margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#24a879"
                        stopOpacity={0.16}
                      />
                      <stop offset="100%" stopColor="#24a879" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient
                      id="expenseFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#e89b62"
                        stopOpacity={0.16}
                      />
                      <stop offset="100%" stopColor="#e89b62" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#edf0f5" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#8991a3", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#8991a3", fontSize: 11 }}
                    tickFormatter={(v) =>
                      v >= 1000 ? `₹${v / 1000}k` : `₹${v}`
                    }
                  />
                  <Tooltip
                    formatter={(v) => money(v)}
                    contentStyle={{
                      border: "1px solid #edf0f5",
                      borderRadius: 12,
                      boxShadow: "0 8px 24px #1d254014",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#24a879"
                    strokeWidth={2.5}
                    fill="url(#incomeFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Expenses"
                    stroke="#e89b62"
                    strokeWidth={2.5}
                    fill="url(#expenseFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="chart-empty">
              <TrendingUp size={26} />
              <strong>Your cash flow will show here</strong>
              <span>Add transactions to build your monthly picture.</span>
            </div>
          )}
          <div className="chart-legend">
            <span>
              <i className="legend-dot income-dot" /> Income
            </span>
            <span>
              <i className="legend-dot expense-dot" /> Expenses
            </span>
          </div>
        </section>
        <section className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent activity</h3>
              <p>Your latest money movements</p>
            </div>
            <button
              className="text-button"
              onClick={() => setPage("transactions")}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="activity-list">
            {summary.recent?.length ? (
              summary.recent.slice(0, 5).map((t) => (
                <div className="activity-item" key={t._id}>
                  <div className={`activity-icon ${t.type}`}>
                    {t.type === "income" ? (
                      <ArrowDownLeft size={17} />
                    ) : (
                      <ArrowUpRight size={17} />
                    )}
                  </div>
                  <div className="activity-copy">
                    <strong>{t.title}</strong>
                    <span>
                      {t.category} · {dateLabel(t.date)}
                    </span>
                  </div>
                  <strong className={`activity-amount ${t.type}`}>
                    {t.type === "income" ? "+" : "−"}
                    {money(t.amount)}
                  </strong>
                </div>
              ))
            ) : (
              <div className="empty-small">
                No transactions yet. Add your first one to get started.
              </div>
            )}
          </div>
        </section>
      </div>
      <section className="tip-strip">
        <div className="tip-mark">
          <TrendingUp size={18} />
        </div>
        <div>
          <strong>A small habit makes a big difference.</strong>
          <p>
            Record purchases as they happen to keep your spending picture
            useful.
          </p>
        </div>
        <button className="text-button" onClick={openAdd}>
          Add one now <ArrowRight size={14} />
        </button>
      </section>
    </div>
  );
}
