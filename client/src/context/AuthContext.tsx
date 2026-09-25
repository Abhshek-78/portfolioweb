import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentAdmin, logoutAdmin } from "../services/authService";


interface Admin {
  id: string;
  email: string;
}

interface AuthContextType {
  admin: Admin | null;
  loading: boolean;
  isAuthenticated: boolean;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [admin, setAdmin] = useState<Admin | null>(null);

  const [loading, setLoading] = useState(true);

  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const checkAuth = async () => {
    try {
      setLoading(true);

      const response = await getCurrentAdmin();

      setAdmin(response.admin);

      setIsAuthenticated(true);
    } catch (error) {
      setAdmin(null);

      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);
  const logout = async () => {
  try {
    await logoutAdmin();

    setAdmin(null);
    setIsAuthenticated(false);

  } catch (error) {
    console.error("Logout failed:", error);
  }
};

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated,
        checkAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
