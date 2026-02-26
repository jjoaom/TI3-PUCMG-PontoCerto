import { api } from "./api";


// ===== VERIFICAÇÃO =====
export const isAuthenticated = async () => {
  // Tenta buscar perfil do usuário logado
  try {
    console.log("isAuth func");
    await api.get("/auth/me");
    return true;
  } catch {
    return false;
  }
};

export const isAdmin = async () => {
  try {
    console.log("isAdmin func");
    const { data } = await api.get("/auth/me");
    const roles = data?.roles || data?.user?.roles || [];
    return roles.includes("ADMIN");
  } catch {
    return false;
  }
};

export const getUsername = async () => {
  try {
    console.log("getUser func");
    const { data } = await api.get("/auth/me");
    return data?.username || data?.user?.username || null;
  } catch {
    return null;
  }
};

// ===== AUTO LOGOUT =====
// Auto logout agora é controlado pelo backend (expiração do cookie)
export const setupAutoLogout = () => { };
export const clearAutoLogout = () => { };
