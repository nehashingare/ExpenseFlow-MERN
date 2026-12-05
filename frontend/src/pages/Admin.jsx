
import { useEffect, useState } from "react";
import {
  Users,
  Receipt,
  TrendingUp,
  TrendingDown,
  Trash2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import api, { errorMessage } from "../services/api";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState("");

  const loadAdminData = async () => {
    setLoading(true);
    setError("");

    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
      ]);

      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Delete ${name} and all their transactions and budgets? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeleting(id);
    setError("");

    try {
      await api.delete(`/admin/users/${id}`);
      await loadAdminData();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDeleting("");
    }
  };

  if (loading) {
    return <div className="feature-page">Loading admin dashboard...</div>;
  }

  return (
    <section className="feature-page">
      <div className="feature-heading admin-heading">
        <div>
          <span>ADMINISTRATION</span>
          <h1>Admin Dashboard</h1>
          <p>Monitor ExpenseFlow users and application activity.</p>
        </div>

        <button className="glass-secondary" onClick={loadAdminData}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {error && <div className="auth-error">{error}</div>}

      {stats && (
        <div className="admin-stats">
          <div className="glass-panel stat-card">
            <Users />
            <span>Total Users</span>
            <strong>{stats.totalUsers}</strong>
          </div>

          <div className="glass-panel stat-card">
            <Receipt />
            <span>Total Transactions</span>
            <strong>{stats.totalTransactions}</strong>
          </div>

          <div className="glass-panel stat-card">
            <TrendingUp />
            <span>Total Income</span>
            <strong>₹{Number(stats.totalIncome).toLocaleString("en-IN")}</strong>
          </div>

          <div className="glass-panel stat-card">
            <TrendingDown />
            <span>Total Expenses</span>
            <strong>₹{Number(stats.totalExpense).toLocaleString("en-IN")}</strong>
          </div>
        </div>
      )}

      <div className="glass-panel admin-users">
        <div className="admin-table-heading">
          <div>
            <h2>Registered Users</h2>
            <p>Manage user accounts.</p>
          </div>
          <ShieldCheck size={25} />
        </div>

        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td>
                    <span className="role-pill">
                      {item.role}
                    </span>
                  </td>
                  <td>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                  <td>
                    {item.role === "admin" ? (
                      <span className="protected-label">Protected</span>
                    ) : (
                      <button
                        className="delete-user"
                        disabled={deleting === item._id}
                        onClick={() => handleDelete(item._id, item.name)}
                        title="Delete user"
                      >
                        <Trash2 size={17} />
                        {deleting === item._id ? "Deleting..." : "Delete"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="5">No registered users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
