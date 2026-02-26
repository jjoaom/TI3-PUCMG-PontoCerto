import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { IMaskInput } from "react-imask";
import { api } from "../../services/api";
import { ModalAlert } from "../../components/ModalAlert";

function validarEmail(email) {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}

export default function Confirm() {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState("success");
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState({});

  function validarCampos() {
    const newErrors = {};
    if (!email.trim()) newErrors.email = "Email é obrigatório.";
    else if (!validarEmail(email)) newErrors.email = "Email inválido.";
    if (!code || code.length !== 6) newErrors.code = "O código deve ter 6 dígitos.";
    return newErrors;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    const camposComErro = validarCampos();
    setErrors(camposComErro);

    if (Object.keys(camposComErro).length > 0) {
      setModalMessage("Preencha todos os campos corretamente.");
      setModalType("danger");
      setShowModal(true);
      return;
    }

    setIsLoading(true);

    const data = {
      email: email,
      code: code,
    };

    try {
      const response = await api.post("/auth/verify", data);

      if (response.status === 200) {
        setModalMessage(
          "Conta confirmada com sucesso! Você será redirecionado para o login."
        );
        setModalType("success");
        // Não fechamos o modal aqui, mas no handler, para garantir o redirecionamento.
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.error ||
        "Erro na verificação do código. Tente novamente ou verifique se o código expirou.";
      setModalMessage(errorMessage);
      setModalType("danger");
    } finally {
      setIsLoading(false);
      setShowModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    // Redireciona para o login apenas se a operação for um sucesso
    if (modalType === "success") {
      navigate("/login");
    }
  };

  return (
    <div
      className="container d-flex flex-column justify-content-center align-items-center py-5"
      style={{ minHeight: "100vh" }}
    >
      <ModalAlert
        show={showModal}
        message={modalMessage}
        type={modalType}
        onClose={handleCloseModal}
      />

      <div
        className="card p-4 shadow w-100"
        style={{ maxWidth: 400, width: "100%" }}
      >
        <h2 className="mb-4 text-center">Verificar Conta</h2>
        <p className="text-center text-muted">
          Insira o email cadastrado e o código de 6 dígitos que enviamos para sua caixa de entrada.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {/* Campo Email */}
          <div className="form-floating mb-3">
            <input
              type="email"
              className={`form-control ${errors.email ? "is-invalid" : ""}`}
              id="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="email">Email de Cadastro</label>
            {errors.email && (
              <div className="invalid-feedback d-block">{errors.email}</div>
            )}
          </div>

          {/* Campo Código de 6 dígitos */}
          <div className="form-floating mb-4">
            <IMaskInput
              mask="000000"
              placeholder="000000"
              value={code}
              onAccept={(value) => setCode(value)}
              className={`form-control ${errors.code ? "is-invalid" : ""}`}
              id="code"
              required
              unmask={false}
            />
            <label htmlFor="code">Código de Verificação (6 dígitos)</label>
            {errors.code && (
              <div className="invalid-feedback d-block">{errors.code}</div>
            )}
          </div>

          <div className="text-center">
            <button
              type="submit"
              className="btn btn-primary fw-bold px-4 w-100"
              disabled={isLoading}
            >
              {isLoading ? "Verificando..." : "Confirmar Conta"}
            </button>
          </div>
        </form>

        <hr className="my-4" />
        <p className="text-center">
          <Link to="/login" className="link-primary">
            Voltar para Login
          </Link>
        </p>
      </div>
    </div>
  );
}