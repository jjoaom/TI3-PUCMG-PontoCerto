import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { api } from "../../services/api";
import { ModalAlert } from "../../components/ModalAlert";
import { IMaskInput } from "react-imask"; // Reutilizando a máscara do Confirm.jsx

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation(); // Para pegar o email da página anterior

  const [email, setEmail] = useState(location.state?.email || "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ show: false, message: "", type: "success" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setModal({ show: true, message: "As senhas não conferem!", type: "danger" });
      return;
    }
    setLoading(true);

    try {
      // ETAPA 2: Chama /reset-password
      await api.post("/auth/reset-password", {
        email,
        code,
        newPassword,
        confirmPassword,
      });

      setModal({ 
        show: true, 
        message: "Senha alterada com sucesso!", 
        type: "success" 
      });
      
      setTimeout(() => navigate("/login"), 2000);

    } catch (error) {
      // Captura erros do backend (ex: "Token expirado", "Token inválido")
      const errorMsg = error.response?.data?.message || error.response?.data || "Erro ao resetar senha.";
      setModal({ show: true, message: errorMsg, type: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 d-flex justify-content-center">
      <div className="card p-4 w-50 shadow">
        <h2 className="mb-4 text-center">Redefinir Senha</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-floating mb-3">
            <input
              type="email"
              className="form-control"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="email">Email</label>
          </div>
          
          <div className="form-floating mb-3">
            <IMaskInput
              mask="000000"
              className="form-control"
              id="code"
              placeholder="000000"
              onAccept={(value) => setCode(value)}
              required
              unmask={false}
            />
            <label htmlFor="code">Código de 6 dígitos</label>
          </div>

          <div className="form-floating mb-3">
            <input
              type="password"
              className="form-control"
              id="newPassword"
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <label htmlFor="newPassword">Nova Senha</label>
          </div>
          
          <div className="form-floating mb-3">
            <input
              type="password"
              className="form-control"
              id="confirmPassword"
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <label htmlFor="confirmPassword">Confirmar Nova Senha</label>
          </div>

          <div className="d-flex justify-content-center">
            <button className="btn btn-primary w-50" type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Salvar Nova Senha"}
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