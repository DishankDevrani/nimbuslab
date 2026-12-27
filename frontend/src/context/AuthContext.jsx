import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

const normalizeUser = (user) => ({
  ...user,
  id: user.id || user._id
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem("nimbuslab_token");
    setUser(null);
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("nimbuslab_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await authAPI.getProfile();

        setUser(normalizeUser(response.data.user));
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    window.addEventListener("nimbuslab:logout", logout);

    initializeAuth();

    return () => {
      window.removeEventListener("nimbuslab:logout", logout);
    };
  }, []);

  const login = async (email, password) => {
    const response = await authAPI.login({
      email,
      password
    });

    const { token, user } = response.data;

    localStorage.setItem("nimbuslab_token", token);
    setUser(normalizeUser(user));

    return user;
  };

  const register = async (name, email, password) => {
    const response = await authAPI.register({
      name,
      email,
      password
    });

    const { token, user } = response.data;

    localStorage.setItem("nimbuslab_token", token);
    setUser(normalizeUser(user));

    return user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin: user?.role === "admin"
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}