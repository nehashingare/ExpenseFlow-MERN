import {
  LayoutDashboard,
  ArrowLeftRight,
  WalletCards,
  ChartNoAxesCombined,
  CircleHelp,
  PanelLeftClose,
  User,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Sidebar({ page, setPage, open, setOpen }) {
  const { user } = useAuth();

  const items = [
    ["Overview", "overview", LayoutDashboard],
    ["Transactions", "transactions", ArrowLeftRight],
    ["Budgets", "budgets", WalletCards],
    ["Insights", "insights", ChartNoAxesCombined],
    ["My Account", "account", User],
  ];

  if (user?.role === "admin") {
    items.push(["Admin Dashboard", "admin", ShieldCheck]);
  }

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark">e</div>
        <span>
          expense<span className="brand-light">flow</span>
        </span>
      </div>

      <div className="workspace-label">WORKSPACE</div>

      <nav>
        {items.map(([label, key, Icon]) => (
          <button
            key={key}
            className={`nav-item ${page === key ? "active" : ""}`}
            onClick={() => {
              setPage(key);
              setOpen(false);
            }}
          >
            <Icon size={18} strokeWidth={1.9} />
            <span>{label}</span>

            {key === "transactions" && <span className="nav-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <div className="help-icon">
            <CircleHelp size={17} />
          </div>

          <strong>Need a hand?</strong>

          <p>
            Keep your records up to date for a clearer picture of your finances.
          </p>
        </div>

        <div className="profile-row">
          <div className="avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div>
            <strong>{user?.name || "User"}</strong>
            <small>{user?.email || "ExpenseFlow account"}</small>
          </div>

          <button
            className="icon-button mobile-close"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
          >
            <PanelLeftClose size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
