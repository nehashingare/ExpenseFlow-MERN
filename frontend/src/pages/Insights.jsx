import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { ChartNoAxesCombined, Info } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { money } from "../utils/format";
const COLORS = [
  "#7766d8",
  "#31a982",
  "#e7a064",
  "#5a91ce",
  "#d77e9b",
  "#8d9aaa",
  "#c4a44f",
  "#6c7eae",
];
export default function Insights({ refreshKey }) {
  const [monthly, setMonthly] = useState([]),
    [cats, setCats] = useState([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      api.get("/analytics/monthly"),
      api.get("/analytics/categories"),
    ])
      .then(([m, c]) => {
        if (alive) {
          setMonthly(m.data.data);
          setCats(c.data.data);
          setError("");
        }
      })
      .catch((e) => alive && setError(errorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [refreshKey]);
  const total = cats.reduce((s, x) => s + x.total, 0);
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">PATTERNS, NOT GUESSWORK</div>
          <h1>Spending insights</h1>
          <p className="page-subtitle">
            A closer look at where your money goes.
          </p>
        </div>
        <div className="insight-badge">
          <ChartNoAxesCombined size={17} /> Monthly view
        </div>
      </div>
      {error && <div className="notice error-notice">{error}</div>}
      <div className="insight-grid">
        <section className="panel insight-panel">
          <div className="panel-heading">
            <div>
              <h3>Income vs expenses</h3>
              <p>Month-by-month comparison · last six months</p>
            </div>
          </div>
          <div className="large-chart">
            {loading ? (
              "Loading…"
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthly}
                  margin={{ top: 12, right: 12, left: -16, bottom: 0 }}
                >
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
                    tickFormatter={(v) => (v >= 1000 ? `₹${v / 1000}k` : v)}
                  />
                  <Tooltip formatter={(v) => money(v)} />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#31a982"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="expense"
                    name="Expenses"
                    fill="#e7a064"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
        <section className="panel insight-panel">
          <div className="panel-heading">
            <div>
              <h3>Expense categories</h3>
              <p>Current month breakdown</p>
            </div>
          </div>
          {cats.length ? (
            <>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={cats}
                      dataKey="total"
                      nameKey="category"
                      innerRadius={65}
                      outerRadius={94}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {cats.map((c, i) => (
                        <Cell
                          key={c.category}
                          fill={COLORS[i % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => money(v)} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{money(total)}</strong>
                  <span>Total spent</span>
                </div>
              </div>
              <div className="category-legend">
                {cats.map((c, i) => (
                  <div key={c.category}>
                    <span>
                      <i style={{ background: COLORS[i % COLORS.length] }} />
                      {c.category}
                    </span>
                    <strong>{money(c.total)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="chart-empty">
              <Info size={25} />
              <strong>No expense data yet</strong>
              <span>Add an expense this month to see the breakdown.</span>
            </div>
          )}
        </section>
      </div>
      <div className="notice info-notice">
        <Info size={17} />
        <span>
          Insights are calculated from the transactions saved in your
          ExpenseFlow database. Category totals reflect the current calendar
          month.
        </span>
      </div>
    </div>
  );
}
