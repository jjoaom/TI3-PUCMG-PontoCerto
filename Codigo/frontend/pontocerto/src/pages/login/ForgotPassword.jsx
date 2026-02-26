import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { api } from "../../services/api";
import { ModalAlert } from "../../components/ModalAlert";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const emailFromState = location.state?.email || "";

  const [email, setEmail] = useState(emailFromState);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ show: false, message: "", type: "success" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/auth/reset-password", {
        email,
        code,
        newPassword,
        confirmPassword,
      });

      setModal({
        show: true,
        message: response.data.message || "Senha alterada com sucesso!",
        type: "success",
      });

      setTimeout(() => navigate("/login"), 2500);

    } catch (error) {
      const msg = error.response?.data || "Falha ao redefinir senha.";
      setModal({
        show: true,
        message: typeof msg === "string" ? msg : "Erro inesperado.",
        type: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 d-flex justify-content-center">
      <div className="card p-4 w-50 shadow">
        <h2 className="mb-4 text-center">Redefinir Senha</h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="fp-email">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              id="fp-email"
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="fp-code">Código de Verificação</label>
            <input
              type="text"
              className="form-control"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              maxLength={6}
              id="fp-code"
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="fp-newPassword">Nova Senha</label>
            <input
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              id="fp-newPassword"
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="fp-confirmPassword">Confirmar Nova Senha</label>
            <input
              type="password"
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              id="fp-confirmPassword"
            />
          </div>

          <div className="d-flex justify-content-center">
            <button className="btn btn-primary w-50" type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Alterar Senha"}
            </button>
          </div>
        </form>
      </div>

      <ModalAlert
        show={modal.show}
        message={modal.message}
        type={modal.type}
        onClose={() => setModal({ ...modal, show: false })}
      />
    </div>
  );
}
