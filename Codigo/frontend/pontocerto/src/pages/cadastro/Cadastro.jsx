import { useState } from "react";
import logoCadastro from "../../assets/logoCadastro.png";
import { IMaskInput } from "react-imask";
import {api}  from "../../services/api";
import { ModalAlert } from "../../components/ModalAlert";

function validarEmail(email) {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}

function validarSenhaForte(senha) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,64}$/.test(senha);
}

function validarTelefone(telefone) {
  return /^\(\d{2}\) \d{4,5}-\d{4}$/.test(telefone);
}

function validarCpf(cpf) {
  return /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf);
}

export default function Cadastro() {
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState("success");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [confSenha, setConfSenha] = useState("");
  const [errors, setErrors] = useState({});

  function validarCampos() {
    const newErrors = {};
    if (!nome.trim()) newErrors.nome = "Nome é obrigatório.";
    if (!email.trim()) newErrors.email = "Email é obrigatório.";
    else if (!validarEmail(email)) newErrors.email = "Email inválido.";
    if (!telefone.trim()) newErrors.telefone = "Telefone é obrigatório.";
    else if (!validarTelefone(telefone)) newErrors.telefone = "Telefone incompleto.";
    if (!cpf.trim()) newErrors.cpf = "CPF é obrigatório.";
    else if (!validarCpf(cpf)) newErrors.cpf = "CPF incompleto.";
    if (!senha) newErrors.senha = "Senha é obrigatória.";
    else if (!validarSenhaForte(senha))
      newErrors.senha =
        "A senha deve ter ao menos 8 caracteres, incluindo maiúscula, minúscula, número e símbolo.";
    if (!confSenha) newErrors.confSenha = "Confirme a senha.";
    else if (senha !== confSenha)
      newErrors.confSenha = "As senhas não coincidem.";
    return newErrors;
  }

  async function coletaDados(e) {
    e.preventDefault();
    const camposComErro = validarCampos();
    setErrors(camposComErro);

    if (Object.keys(camposComErro).length > 0) {
      setModalMessage("Preencha todos os campos corretamente.");
      setModalType("danger");
      setShowModal(true);
      return;
    }

    const dados = {
      name: nome,
      cpf: cpf.replace(/\D/g, ""),
      telefone: telefone.replace(/\D/g, ""),
      user: {
        username: email,
        email: email,
        password: senha,
      },
    };

    try {
      await api.post("/auth/register", dados);
      
      // MENSAGEM CORRIGIDA para refletir o código de 6 dígitos
      setModalMessage(
        "Cadastro realizado com sucesso! Verifique seu email para obter o código de ativação e ative sua conta."
      );
      
      setModalType("success");
      setShowModal(true);
      setNome("");
      setEmail("");
      setTelefone("");
      setCpf("");
      setSenha("");
      setConfSenha("");
      setErrors({});
    } catch (erro) {
      const msg =
        erro.response?.data?.error ||
        "Não foi possível criar o usuário: " + erro.message;
      setModalMessage(msg);
      setModalType("danger");
      setShowModal(true);
    }
  }

  return (
    <div
      className="container d-flex flex-column align-items-center py-4"
      style={{ minHeight: "100vh" }}
    >
      <ModalAlert
        show={showModal}
        message={modalMessage}
        type={modalType}
        onClose={() => setShowModal(false)}
      />

      <img
        src={logoCadastro}
        alt="User Icon"
        className="mb-4"
        style={{ width: "150px", maxWidth: "80vw", height: "auto" }}
      />

      <form
        onSubmit={coletaDados}
        className="card p-4 shadow w-100"
        style={{ maxWidth: 500, width: "100%" }}
        noValidate
      >
        <div className="row g-4">
          {/* Dados pessoais */}
          <div className="col-12">
            <h3 className="mb-3 text-center text-md-start">Dados Pessoais</h3>
            <div className="form-floating mb-3">
              <input
                type="text"
                className={`form-control ${errors.nome ? "is-invalid" : ""}`}
                id="nome"
                placeholder="Nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
              <label htmlFor="nome">Nome</label>
              {errors.nome && (
                <div className="invalid-feedback d-block">{errors.nome}</div>
              )}
            </div>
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
              <label htmlFor="email">Email</label>
              {errors.email && (
                <div className="invalid-feedback d-block">{errors.email}</div>
              )}
            </div>
            <div className="form-floating mb-3">
              <IMaskInput
                mask="(00) 00000-0000"
                placeholder="(00) 00000-0000"
                value={telefone}
                onAccept={(value) => setTelefone(value)}
                className={`form-control ${errors.telefone ? "is-invalid" : ""}`}
                id="telefone"
                required
                unmask={false}
              />
              <label htmlFor="telefone">Telefone</label>
              {errors.telefone && (
                <div className="invalid-feedback d-block">{errors.telefone}</div>
              )}
            </div>
            <div className="form-floating mb-3">
              <IMaskInput
                mask="000.000.000-00"
                placeholder="000.000.000-00"
                value={cpf}
                onAccept={(value) => setCpf(value)}
                className={`form-control ${errors.cpf ? "is-invalid" : ""}`}
                id="cpf"
                required
                unmask={false}
              />
              <label htmlFor="cpf">CPF</label>
              {errors.cpf && (
                <div className="invalid-feedback d-block">{errors.cpf}</div>
              )}
            </div>
            <div className="form-floating mb-3">
              <input
                type="password"
                className={`form-control ${errors.senha ? "is-invalid" : ""}`}
                id="senha"
                placeholder="Senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
              <label htmlFor="senha">Senha</label>
              <div className="form-text">
                A senha deve ter ao menos 8 caracteres, incluindo maiúscula, minúscula, número e símbolo.
              </div>
              {errors.senha && (
                <div className="invalid-feedback d-block">{errors.senha}</div>
              )}
            </div>
            <div className="form-floating mb-3">
              <input
                type="password"
                className={`form-control ${errors.confSenha ? "is-invalid" : ""}`}
                id="confSenha"
                placeholder="Confirme a senha"
                value={confSenha}
                onChange={(e) => setConfSenha(e.target.value)}
                required
              />
              <label htmlFor="confSenha">Confirme a senha</label>
              {errors.confSenha && (
                <div className="invalid-feedback d-block">{errors.confSenha}</div>
              )}
            </div>
          </div>
        </div>

        <div className="text-center mt-4">
          <button
            type="submit"
            className="btn btn-primary fw-bold px-4 w-100 w-md-auto"
          >
            Cadastrar
          </button>
        </div>
      </form>
    </div>
  );
}