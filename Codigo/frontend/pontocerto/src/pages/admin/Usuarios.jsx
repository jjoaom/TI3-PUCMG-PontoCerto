import { useEffect, useState } from "react";
import {api}  from "../../services/api";
import { getUsername } from "../../services/auth";
import { useNavigate } from "react-router-dom";
import { ModalAlert } from "../../components/ModalAlert";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { IMaskInput } from "react-imask";

export default function Usuarios() {
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState([]);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [modalAlert, setModalAlert] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const showModal = (message, type = "success") => {
    setModalAlert({
      show: true,
      message,
      type,
    });
  };

  const closeModal = () => {
    setModalAlert({
      show: false,
      message: "",
      type: "success",
    });
  };

  const carregarUsuarios = async () => {
    try {
      const usuariosAPI = await api.get("/customers");
      setUsuarios(usuariosAPI.data);
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
    }
  };

  const handleCriarOuAtualizar = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      showModal("Nome é obrigatório", "danger");
      return;
    }
    if (!username.trim()) {
      showModal("Username é obrigatório", "danger");
      return;
    }
    if (!email.trim()) {
      showModal("Email é obrigatório", "danger");
      return;
    }

    const customerData = {
      name,
      cpf: cpf.replace(/\D/g, ""),
      telefone: telefone.replace(/\D/g, ""),
      enabled,
      user: {
        id: editandoId
          ? usuarios.find((u) => u.id === editandoId)?.user?.id
          : undefined,
        username,
        email,
        ...(password && { password }),
      },
    };

    try {
      if (editandoId) {
        await api.put(`/customers/${editandoId}`, customerData);
        showModal("Usuário atualizado com sucesso!");
      } else {
        if (!password) {
          showModal("Senha é obrigatória no cadastro", "danger");
          return;
        }
        await api.post("/customers", customerData);
        showModal("Usuário criado com sucesso!");
      }

      resetarFormulario();
      carregarUsuarios();
    } catch (error) {
      console.error("Erro ao salvar usuário:", error);
      showModal("Erro ao salvar usuário", "danger");
    }
  };

  const handleEditar = (usuario) => {
    setEditandoId(usuario.id);
    setName(usuario.name ?? "");
    setUsername(usuario.user?.username ?? "");
    setEmail(usuario.user?.email ?? "");
    setCpf(usuario.cpf ?? "");
    setTelefone(usuario.telefone ?? "");
    setEnabled(usuario.user?.enabled ?? true);
  };

  const handleDeletar = async (id, userName) => {
    const userLogado = getUsername();
    if (userName === userLogado) {
      showModal("Você não pode excluir seu próprio usuário.", "warning");
      return;
    }

    if (window.confirm(`Deseja realmente excluir o usuário ${userName}?`)) {
      try {
        await api.delete(`/customers/${id}`);
        carregarUsuarios();
        showModal("Usuário deletado com sucesso!");
      } catch (error) {
        console.error("Erro ao deletar usuário:", error);
        showModal("Erro ao deletar usuário", "danger");
      }
    }
  };

  const resetarFormulario = () => {
    setName("");
    setUsername("");
    setEmail("");
    setPassword("");
    setCpf("");
    setTelefone("");
    setEnabled(true);
    setEditandoId(null);
  };

  useEffect(() => {
    carregarUsuarios();
  }, [navigate]);

  return (
    <div className="container py-3">
      <p className="text-center azul h2 mb-4">Gestão de Clientes</p>

      {/* FORMULÁRIO */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleCriarOuAtualizar}>
            <h5 className="mb-3">
              {editandoId ? "Editar Usuário" : "Criar Novo Usuário"}
            </h5>
            <div className="row g-3">
              <div className="col-12 col-md-6 col-lg-4">
                <label className="form-label" htmlFor="user-nome">Nome</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  id="user-nome"
                />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <label className="form-label" htmlFor="user-username">Username</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  id="user-username"
                />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <label className="form-label" htmlFor="user-email">Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  id="user-email"
                />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <label className="form-label" htmlFor="user-cpf">CPF</label>
                <IMaskInput
                  mask="000.000.000-00"
                  placeholder="000.000.000-00"
                  value={cpf}
                  onAccept={(value) => setCpf(value)}
                  className="form-control"
                  required
                  id="user-cpf"
                />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <label className="form-label" htmlFor="user-telefone">Telefone</label>
                <IMaskInput
                  mask="(00) 00000-0000"
                  placeholder="(00) 00000-0000"
                  value={telefone}
                  onAccept={(value) => setTelefone(value)}
                  className="form-control"
                  required
                  id="user-telefone"
                />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <label className="form-label" htmlFor="user-password">
                  {editandoId ? "Nova senha (opcional)" : "Senha"}
                </label>
                <input
                  type="password"
                  className="form-control"
                  placeholder={editandoId ? "Nova senha (opcional)" : "Senha"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editandoId}
                  id="user-password"
                />
              </div>
              <div className="col-6 col-md-3 col-lg-2 d-flex align-items-center">
                <div className="form-check mt-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setEnabled(e.target.checked)}
                    id="checkAtivo"
                  />
                  <label className="form-check-label ms-1" htmlFor="checkAtivo">
                    Ativo
                  </label>
                </div>
              </div>
              <div className="col-6 col-md-3 col-lg-2 d-grid mt-3">
                <button type="submit" className="btn btn-success btn-design">
                  {editandoId ? "Salvar" : "Criar"}
                </button>
              </div>
            </div>

            {editandoId && (
              <div className="mt-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-design btn-sm"
                  onClick={resetarFormulario}
                >
                  Cancelar edição
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* TABELA DE USUÁRIOS */}
      <div className="card shadow-sm mb-4">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Ativo</th>
                  <th>Nome</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody className="table-group-divider azul">
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.user?.enabled ? (
                        <FaCheckCircle color="green" />
                      ) : (
                        <FaTimesCircle color="red" />
                      )}
                    </td>
                    <td>{u.name}</td>
                    <td>{u.user?.username}</td>
                    <td className="text-break">{u.user?.email}</td>
                    <td>
                      <IMaskInput
                        mask="000.000.000-00"
                        value={u.cpf}
                        disabled
                        unmask={false}
                        className="form-control-plaintext p-0 m-0 bg-transparent border-0"
                      />
                    </td>
                    <td>
                      <IMaskInput
                        mask="(00) 00000-0000"
                        value={u.telefone}
                        disabled
                        unmask={false}
                        className="form-control-plaintext p-0 m-0 bg-transparent border-0"
                      />
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleEditar(u)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeletar(u.id, u.user?.username)}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {usuarios.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted">
                      Nenhum usuário cadastrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <ModalAlert
        show={modalAlert.show}
        message={modalAlert.message}
        type={modalAlert.type}
        onClose={closeModal}
      />
    </div>
  );
}
