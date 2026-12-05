import { useState } from "react";
import { Menu, ChevronDown, LogOut, User, ShieldCheck } from "lucide-react";

import { useAuth } from "./context/AuthContext";

import Sidebar from "./components/Sidebar";
import TransactionModal from "./components/TransactionModal";

import Overview from "./pages/Overview";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import Insights from "./pages/Insights";
import Account from "./pages/Account";
import Admin from "./pages/Admin";
import Auth from "./pages/Auth";

import api, { errorMessage } from "./services/api";

const titles = {
  overview: "Overview",
  transactions: "Transactions",
  budgets: "Budgets",
  insights: "Insights",
  account: "My Account",
  admin: "Admin Dashboard",
};

export default function App() {
  const { user, loading, logout } = useAuth();

  const [page, setPage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const changed = () => {
    setRefreshKey((key) => key + 1);
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2600);
  };

  const openAdd = () => {
    setEditing(null);
    setModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setModal(true);
  };

  const save = async (payload) => {
    setSaving(true);

    try {
      if (editing) {
        await api.put(`/transactions/${editing._id}`, payload);
      } else {
        await api.post("/transactions", payload);
      }

      setModal(false);
      showToast(editing ? "Transaction updated" : "Transaction added");
      changed();
    } catch (error) {
      throw errorMessage(error);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    setPage("overview");
    setProfileMenuOpen(false);
    setSidebarOpen(false);
  };

  const navigate = (nextPage) => {
    if (nextPage === "admin" && user?.role !== "admin") {
      setPage("overview");
      return;
    }

    setPage(nextPage);
    setSidebarOpen(false);
    setProfileMenuOpen(false);
  };

  if (loading) {
    return <div className="auth-loading">Loading ExpenseFlow...</div>;
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        setPage={navigate}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />

      {sidebarOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <span className="breadcrumb">
              Workspace <b>/</b> {titles[page] || "Overview"}
            </span>
          </div>

          <div className="topbar-right">
            <span className="today-label">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </span>

            <div className="topbar-divider" />

            <div className="profile-menu-wrapper">
              <button
                className="user-mini"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-expanded={profileMenuOpen}
              >
                <div className="avatar">
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <span>{user.name || "My Account"}</span>
                <ChevronDown size={15} />
              </button>

              {profileMenuOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-info">
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </div>

                  <button onClick={() => navigate("account")}>
                    <User size={16} />
                    My Account
                  </button>

                  {user.role === "admin" && (
                    <button onClick={() => navigate("admin")}>
                      <ShieldCheck size={16} />
                      Admin Dashboard
                    </button>
                  )}

                  <button className="logout-option" onClick={handleLogout}>
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {page === "overview" && (
          <Overview
            refreshKey={refreshKey}
            setPage={navigate}
            openAdd={openAdd}
          />
        )}

        {page === "transactions" && (
          <Transactions
            refreshKey={refreshKey}
            onAdd={openAdd}
            onEdit={openEdit}
            onChanged={changed}
          />
        )}

        {page === "budgets" && (
          <Budgets refreshKey={refreshKey} onChanged={changed} />
        )}

        {page === "insights" && <Insights refreshKey={refreshKey} />}

        {page === "account" && <Account />}

        {page === "admin" && user.role === "admin" && <Admin />}

        <footer className="app-footer">
          <span>ExpenseFlow</span>
          <span>Make every rupee count.</span>
          <span>Personal finance workspace</span>
        </footer>
      </main>

      {modal && (
        <TransactionModal
          initial={editing}
          onClose={() => setModal(false)}
          onSave={save}
          saving={saving}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
