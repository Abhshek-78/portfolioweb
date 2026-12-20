import axios from "axios";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentAdmin,
  logoutAdmin,
  type Admin,
} from "../services/authService";

interface AuthContextType {
  admin: Admin | null;
  loading: boolean;
  isAuthenticated: boolean;
  checkAuth: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);
  const authCheck = useRef<Promise<boolean> | null>(null);

  const checkAuth = useCallback((): Promise<boolean> => {
    if (authCheck.current) {
      return authCheck.current;
    }

    setLoading(true);
    const request = (async () => {
      try {
        const response = await getCurrentAdmin();
        setAdmin(response.admin);
        return true;
      } catch (error: unknown) {
        setAdmin(null);
        if (!axios.isAxiosError(error) || error.response?.status !== 401) {
          console.error("Failed to verify admin session:", error);
        }
        return false;
      } finally {
        setLoading(false);
      }
    })();

    authCheck.current = request;
    void request.finally(() => {
      if (authCheck.current === request) {
        authCheck.current = null;
      }
    });

    return request;
  }, []);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  const logout = async () => {
    setLoading(true);
    try {
      await logoutAdmin();
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated: admin !== null,
        checkAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Auth context intentionally exports this hook alongside its provider.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
