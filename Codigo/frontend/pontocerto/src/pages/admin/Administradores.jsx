import { useEffect, useState } from "react";
import {api}  from "../../services/api";
import { getUsername } from "../../services/auth";
import { useNavigate } from "react-router-dom";
import { ModalAlert } from "../../components/ModalAlert";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

export default function Administradores() {
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState([]);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [enabled, setEnabled] = useState(true);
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
      const response = await api.get("/users");
      const usuariosAPI = response.data;
      const apenasAdmins = usuariosAPI.filter((u) => u.roles.includes("ADMIN"));
      setUsuarios(apenasAdmins);
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
    }
  };

  const handleCriarOuAtualizar = async (e) => {
    e.preventDefault();
    try {
      if (!username.trim()) {
        showModal("Username é obrigatório", "danger");
        return;
      }

      if (!email.trim()) {
        showModal("Email é obrigatório", "danger");
        return;
      }

      const usuario = { username, email, password, enabled };

      if (editandoId) {
        if (!password) {
          delete usuario.password;
        }
        await api.put(`/users/${editandoId}`, usuario);
      } else {
        if (!password) {
          showModal("Senha é obrigatória no cadastro", "danger");
          return;
        }
        await api.post("/users", usuario);
      }

      resetarFormulario();
      carregarUsuarios();
    } catch (error) {
      console.error("Erro ao salvar usuário:", error);
      showModal("Erro ao salvar usuário", "danger");
    }
  };

  const handleEditar = (usuario) => {
    setUsername(usuario.username);
    setPassword("");
    setEditandoId(usuario.id);
  };

  const handleDeletar = async (id, userName) => {
    const userLogado = getUsername();
    if (userName === userLogado) {
      showModal("Você não pode excluir seu próprio usuário.", "warning");
      return;
    }

    if (window.confirm(`Deseja realmente excluir o usuário ${userName}?`)) {
      try {
        await api.delete(`/users/${id}`);
        carregarUsuarios();
      } catch (error) {
        console.error("Erro ao deletar usuário:", error);
        showModal("Erro ao deletar usuário", "danger");
      }
    }
  };

  const resetarFormulario = () => {
    setUsername("");
    setPassword("");
    setEditandoId(null);
  };

  useEffect(() => {
    carregarUsuarios();
  }, [navigate]);

  return (
    <>
      <div className="container">
        <p className="text-center azul h2">Gestão de Administradores</p>
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <form onSubmit={handleCriarOuAtualizar}>
              <h5 className="mb-3">
                {editandoId ? "Editar Usuário" : "Criar Novo Usuário"}
              </h5>
              <div className="row g-3 align-items-end">
                <div className="col-md-3">
                  <label className="form-label" htmlFor="admin-username">Username</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    id="admin-username"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label" htmlFor="admin-email">Email</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required={!editandoId} // email é obrigatório apenas ao criar
                    disabled={!!editandoId} // desabilita o campo ao editar
                    id="admin-email"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label" htmlFor="admin-password">
                    {editandoId ? "Nova senha (opcional)" : "Senha"}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder={editandoId ? "Nova senha (opcional)" : "Senha"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required={!editandoId}
                    id="admin-password"
                  />
                </div>
                <div className="col-md-1">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      value={enabled}
                      onChange={(e) => setEnabled(e.target.checked)}
                      id="checkAtivo"
                    />
                    <label className="form-check-label" htmlFor="checkAtivo">
                      Ativo
                    </label>
                  </div>
                </div>
                <div className="col-md-1 d-grid">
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
        <div className="card shadow-sm">
          <div className="card-body">
            <table className="table table-responsive table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Ativo</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody className="table-group-divider azul">
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.enabled ? (
                        <FaCheckCircle color="green" />
                      ) : (
                        <FaTimesCircle color="red" />
                      )}
                    </td>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td>
                      <span
                        className={`badge ${
                          u.roles.includes("ADMIN")
                            ? "bg-primary"
                            : "bg-success"
                        }`}
                      >
                        {u.roles.join(", ")}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary btn-design me-2"
                        onClick={() => handleEditar(u)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger btn-design"
                        onClick={() => handleDeletar(u.id, u.username)}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
                {usuarios.length === 0 && (
                  <tr>
                    <td colSpan={3} className="text-center text-muted">
                      Nenhum usuário cadastrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <ModalAlert
          show={modalAlert.show}
          message={modalAlert.message}
          type={modalAlert.type}
          onClose={closeModal}
        />
      </div>
    </>
  );
}
