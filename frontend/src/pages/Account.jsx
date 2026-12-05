
import { useState } from "react";
import { User, Mail, Shield, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../services/api";

export default function Account() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    setSaving(true);

    try {
      await updateProfile(name.trim());
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="feature-page">
      <div className="feature-heading">
        <span>PERSONAL SETTINGS</span>
        <h1>My Account</h1>
        <p>Manage your ExpenseFlow profile.</p>
      </div>

      <div className="glass-panel account-card">
        <div className="account-avatar">
          <User size={34} />
        </div>

        <h2>{user?.name}</h2>
        <p>{user?.email}</p>

        <div className="account-role">
          <Shield size={16} />
          {user?.role === "admin" ? "Administrator" : "Standard User"}
        </div>

        <form onSubmit={handleSave} className="account-form">
          <label>
            Full Name
            <div className="account-input">
              <User size={18} />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={50}
              />
            </div>
          </label>

          <label>
            Email Address
            <div className="account-input disabled-input">
              <Mail size={18} />
              <input value={user?.email || ""} disabled />
            </div>
          </label>

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}

          <button className="glass-primary" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </section>
  );
}
