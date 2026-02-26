import { createContext } from "react";
import useSWR from "swr";
import { api } from "../services/api";

const AuthContext = createContext();

const fetcher = (url) =>
  api.get(url, { skipAuthRefresh: true }).then((res) => res.data);

export const AuthProvider = ({ children }) => {
  const {
    data: user,
    error,
    mutate,
  } = useSWR("/auth/me", fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    errorRetryCount: 0,
    onErrorRetry: () => {},
  });

  const loading = !user && !error;
  const isAuthenticated = !!user;
  const isAdmin = user?.roles?.includes("ADMIN") ?? false;

  // LOGIN CENTRALIZADO
  const login = async (username, password) => {
    try {
      const resp = await api.post("/auth/login", {
        username,
        password,
      });

      const userData = resp.data.user || resp.data;

      // Atualiza o SWR sem refetch
      await mutate(userData, false);

      return userData;
    } catch (err) {
      throw err?.response?.data?.message || "Erro ao fazer login";
    }
  };

  // LOGOUT
  const logout = async () => {
    try {
      await api.post("/auth/logout");
      await mutate(null, false);
    } catch (err) {
      console.error("Erro ao deslogar:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdmin,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
