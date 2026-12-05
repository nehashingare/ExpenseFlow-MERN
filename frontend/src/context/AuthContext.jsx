
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the logged-in session after refreshing the page
  useEffect(() => {
    const token = localStorage.getItem("expenseflow_token");

    if (!token) {
      setLoading(false);
      return;
    }

    api.get("/auth/me")
      .then((res) => {
        setUser(res.data.user);
      })
      .catch(() => {
        localStorage.removeItem("expenseflow_token");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Save token and user returned by the backend
  const saveSession = (data) => {
    localStorage.setItem("expenseflow_token", data.token);
    setUser(data.user);
  };

  // Login existing user
  const login = async (email, password) => {
    const res = await api.post("/auth/login", {
      email,
      password,
    });

    saveSession(res.data);

    return res.data;
  };

  // Register new user
  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    saveSession(res.data);

    return res.data;
  };

  // Update account profile
  const updateProfile = async (name) => {
    const res = await api.put("/auth/me", {
      name,
    });

    setUser(res.data.user);

    return res.data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("expenseflow_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
