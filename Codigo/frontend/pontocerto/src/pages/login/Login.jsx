import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/useAuth";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Se já estiver logado, redireciona para perfil
  useEffect(() => {
    if (isAuthenticated) navigate("/perfil");
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(username, password);
      navigate("/");
    } catch (error) {
      setFeedback({
        type: "danger",
        message: "Usuário ou senha inválidos, ou erro no servidor.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 d-flex justify-content-center align-items-center">
      <div className="card p-4 w-50 btn-design">
        <h2 className="mb-4 text-center">Acesse sua conta</h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="login-username">Usuário</label>
            <input
              id="login-username"
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="login-password">Senha</label>
            <input
              id="login-password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Link to="/forgot-password" className="btn btn-link azul-hover">
              Esqueci minha senha
            </Link>
          </div>
          <div className="d-flex justify-content-center">
            <button
              className="btn btn-primary w-25"
              type="submit"
              disabled={loading}
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </div>
        </form>

        <div className="d-flex justify-content-center p-3">
          <Link
            className="link azul link-underline-primary w-50 text-center fw-semibold h5"
            to="/cadastro"
          >
            Cadastre-se
          </Link>
        </div>

        {feedback.message && (
          <div
            className={`alert alert-${feedback.type} text-center mt-3`}
            role="alert"
          >
            {feedback.message}
          </div>
        )}
      </div>
    </div>
  );
}
