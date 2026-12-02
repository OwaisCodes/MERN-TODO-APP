import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
} from "../api/auth.api";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );
  const [loading, setLoading] = useState(true);

  // Save authentication data after successful login/register.
  const saveAuth = useCallback((authData) => {
    localStorage.setItem("token", authData.token);
    setToken(authData.token);
    setUser(authData.user);
  }, []);

  // Clear local authentication data.
  const clearAuth = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  // Register a new account.
  const register = useCallback(async (userData) => {
    const authData = await registerUser(userData);
    saveAuth(authData);
    return authData.user;
  }, [saveAuth]);

  // Login.
  const login = useCallback(async (credentials) => {
    const authData = await loginUser(credentials);
    saveAuth(authData);
    return authData.user;
  }, [saveAuth]);

  // Logout.
  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem("token")) {
        await logoutUser();
      }
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  // Restore the user session when the app loads.
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();

        if (active) {
          setUser(currentUser);
          setToken(savedToken);
        }
      } catch {
        if (active) {
          clearAuth();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, [clearAuth]);

  // Handle unauthorized responses from Axios.
  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuth();
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener(
        "auth:unauthorized",
        handleUnauthorized
      );
    };
  }, [clearAuth]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      register,
      login,
      logout,
    }),
    [user, token, loading, register, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};