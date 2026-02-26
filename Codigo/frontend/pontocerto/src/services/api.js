import axios from "axios";
import createAuthRefreshInterceptor from "axios-auth-refresh";

// Cria a instância do Axios
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true, // Garante que cookies (como o HttpOnly JWT) sejam enviados
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Função para fazer o logout via redirect.
 * OBS: Em uma SPA, é preferível usar a função de navegação do seu roteador
 * (ex: navigate('/login') do react-router-dom) em vez de um reload completo da página.
 * Esta função é mantida caso seja chamada de algum lugar que não tenha acesso ao
 * contexto do roteador.
 */
export const logout = () => {
  window.location.href = "/login";
};

// Lógica que será executada quando uma chamada falhar com 401 Unauthorized
const refreshAuthLogic = async (failedRequest) => {
  try {
    // Tenta fazer a chamada para o endpoint que renova o token/cookie
    await api.post("/auth/refresh");
    
    // Se a chamada acima for bem-sucedida, o novo token já está no cookie.
    // O axios-auth-refresh irá automaticamente refazer a chamada original que falhou.
    return Promise.resolve();
  } catch (err) {
    // --- PONTO CRÍTICO DA CORREÇÃO ---
    // Se o refresh falhar, NÃO chame logout() aqui.
    // Apenas rejeite a promessa. Isso fará com que a chamada original que deu 401
    // falhe permanentemente. O useSWR (ou quem fez a chamada) vai receber esse erro
    // e o estado de autenticação do app será atualizado para `false`, causando
    // o redirecionamento pela lógica de rotas do React, sem um loop.
    // logout(); // <-- REMOVIDO PARA QUEBRAR O LOOP
    
    // Dispara um evento para avisar a aplicação que a autenticação é inválida
    // Isso é opcional, mas pode ser útil para, por exemplo, exibir uma notificação.
    window.dispatchEvent(new Event("authInvalid"));
    
    return Promise.reject(err);
  }
};

// Aplica o interceptor de refresh na instância do axios
createAuthRefreshInterceptor(api, refreshAuthLogic, {
  statusCodes: [401], // Intercepta apenas respostas 401
  // A flag skipAuthRefresh: true em uma chamada específica irá pular este interceptor
});


// Interceptor genérico de respostas (opcional, mas mantido do seu código original)
// Este interceptor roda DEPOIS do createAuthRefreshInterceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;

    // Evita lógicas duplicadas para as rotas de autenticação
    if (
      originalRequest.url.includes("/auth/refresh") ||
      originalRequest.url.includes("/auth/login")
    ) {
      return Promise.reject(error);
    }

    // Dispara um evento global caso o erro final seja 401 ou 403
    // (Isso acontecerá se o refresh token falhar)
    if (error.response?.status === 401 || error.response?.status === 403) {
      window.dispatchEvent(new Event("authInvalid"));
    }

    return Promise.reject(error);
  }
);