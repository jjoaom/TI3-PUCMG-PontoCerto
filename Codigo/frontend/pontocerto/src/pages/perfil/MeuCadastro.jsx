import { useEffect, useState } from "react";
import {api}  from "../../services/api";
import { ModalAlert } from "../../components/ModalAlert";
import { BsCheck, BsCheck2, BsHouse, BsPlus } from "react-icons/bs";
import { IMaskInput } from "react-imask";
import { BsPencil } from "react-icons/bs";
import { BsX } from "react-icons/bs";

// Componente de formulário de endereço
function EnderecoForm({ endereco, onSave, onCancel }) {
  // Normaliza o objeto endereco para garantir que todos os campos sejam string
  const normalizeEndereco = (e) => {
    const obj = e || {};
    return {
      cep: obj.cep ?? "",
      rua: obj.rua ?? "",
      numero: obj.numero ?? "",
      bairro: obj.bairro ?? "",
      cidade: obj.cidade ?? "",
      estado: obj.estado ?? "",
      complemento: obj.complemento ?? "",
    };
  };

  const [form, setForm] = useState(normalizeEndereco(endereco));
  const [erroCep, setErroCep] = useState("");

  const buscarCep = async () => {
    if (!form.cep || form.cep.length < 8) return;
    setErroCep("");
    try {
      const resp = await fetch(
        `https://viacep.com.br/ws/${form.cep.replace(/\D/g, "")}/json/`
      );
      const data = await resp.json(); // <-- aqui
      if (data.erro) throw new Error("CEP não encontrado");
      setForm((f) =>
        normalizeEndereco({
          ...f,
          rua: data.logradouro,
          bairro: data.bairro,
          cidade: data.localidade,
          estado: data.uf,
        })
      );
    } catch {
      setErroCep("CEP não encontrado ou inválido");
    }
  };

  useEffect(() => {
    const cepLimpo = form.cep.replace(/\D/g, "");
    if (cepLimpo.length === 8) {
      buscarCep();
    }
  }, [form.cep]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => normalizeEndereco({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(normalizeEndereco(form));
  };

  return (
    <form onSubmit={handleSubmit} className="mb-3">
      <div className="row g-3">
        {/* CEP */}
        <div className="col-6 col-sm-4 col-md-2">
          <label className="form-label" htmlFor="end-cep">CEP</label>
          <IMaskInput
            mask="00000-000"
            placeholder="00000-000"
            value={form.cep}
            onAccept={(value) => setForm((f) => ({ ...f, cep: value }))}
            id="end-cep"
            required
            onBlur={buscarCep}
            className="form-control"
            unmask={false}
          />
          {erroCep && <div className="text-danger small">{erroCep}</div>}
        </div>

        {/* Rua */}
        <div className="col-12 col-md-6">
          <label className="form-label" htmlFor="end-rua">Rua</label>
          <input
            id="end-rua"
            name="rua"
            className="form-control"
            value={form.rua}
            onChange={handleChange}
            required
          />
        </div>

        {/* Número */}
        <div className="col-6 col-sm-4 col-md-2">
          <label className="form-label" htmlFor="end-numero">Número</label>
          <input
            id="end-numero"
            name="numero"
            className="form-control"
            value={form.numero}
            onChange={handleChange}
            required
          />
        </div>

        {/* Bairro */}
        <div className="col-12 col-sm-6 col-md-4">
          <label className="form-label" htmlFor="end-bairro">Bairro</label>
          <input
            id="end-bairro"
            name="bairro"
            className="form-control"
            value={form.bairro}
            onChange={handleChange}
            required
          />
        </div>

        {/* Cidade */}
        <div className="col-12 col-sm-6 col-md-4">
          <label className="form-label" htmlFor="end-cidade">Cidade</label>
          <input
            id="end-cidade"
            name="cidade"
            className="form-control"
            value={form.cidade}
            onChange={handleChange}
            required
          />
        </div>

        {/* Estado */}
        <div className="col-6 col-sm-4 col-md-2">
          <label className="form-label" htmlFor="end-estado">Estado</label>
          <input
            id="end-estado"
            name="estado"
            className="form-control"
            value={form.estado}
            onChange={handleChange}
            required
          />
        </div>

        {/* Complemento */}
        <div className="col-12 col-md-6">
          <label className="form-label" htmlFor="end-complemento">Complemento</label>
          <input
            id="end-complemento"
            name="complemento"
            className="form-control"
            value={form.complemento}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Botões */}
      <div className="mt-3 d-flex gap-2">
        <button
          type="submit"
          className="btn btn-success d-flex align-items-center gap-1"
        >
          <BsCheck2 />
          Salvar
        </button>
        <button
          type="button"
          className="btn btn-secondary d-flex align-items-center gap-1"
          onClick={onCancel}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default function MeuCadastro() {
  const [usuario, setUsuario] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalAlert, setModalAlert] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const showModal = (message, type = "success") =>
    setModalAlert({ show: true, message, type });
  const closeModal = () =>
    setModalAlert({ show: false, message: "", type: "success" });

  const [enderecos, setEnderecos] = useState([]);
  const [editandoEndereco, setEditandoEndereco] = useState(null);
  const [showEnderecoForm, setShowEnderecoForm] = useState(false);

  const carregarUsuario = async () => {
    setLoading(true);
    try {
      const response = await api.get("/auth/me");
      const data = response.data;
      setUsuario(data);
      setName(data.name || "");
      setEmail(data.user.email || "");
      setCpf(data.cpf || "");
      setTelefone(data.telefone || "");
      const ends = data?.user?.enderecos ?? data?.enderecos ?? [];
      setEnderecos(ends);
    } catch (error) {
      showModal(
        error?.response?.data?.message ||
          error.message ||
          "Erro ao carregar dados do usuário",
        "danger"
      );
    } finally {
      setLoading(false);
    }
  };

  // CRUD Endereços
  const handleAddEndereco = () => {
    setEditandoEndereco(null);
    setShowEnderecoForm(true);
  };

  const handleEditEndereco = (end) => {
    setEditandoEndereco(end);
    setShowEnderecoForm(true);
  };

  const handleDeleteEndereco = async (end) => {
    if (!window.confirm("Deseja realmente excluir este endereço?")) return;
    try {
      await api.delete(`/enderecos/${end.id}`);
      showModal("Endereço removido com sucesso!");
      carregarUsuario();
    } catch (error) {
      showModal(
        error?.response?.data?.message || "Erro ao remover endereço",
        "danger"
      );
    }
  };

  const handleSaveEndereco = async (form) => {
    try {
      if (editandoEndereco) {
        await api.put(`/enderecos/${editandoEndereco.id}`, form);
        showModal("Endereço atualizado com sucesso!");
      } else {
        await api.post(`/enderecos`, form);
        showModal("Endereço cadastrado com sucesso!");
      }
      setShowEnderecoForm(false);
      carregarUsuario();
    } catch (error) {
      showModal(
        error?.response?.data?.message || "Erro ao salvar endereço",
        "danger"
      );
    }
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    try {
      const dados = { telefone };
      if (password) dados.password = password;

      const response = await api.put("/auth/me", dados);
      showModal(response?.data?.message || "Dados atualizados com sucesso!");
      setPassword("");
      carregarUsuario();
    } catch (error) {
      showModal(
        error?.response?.data?.message ||
          error.message ||
          "Erro ao atualizar dados",
        "danger"
      );
    }
  };

  useEffect(() => {
    carregarUsuario();
  }, []);

  if (loading) return <p>Carregando perfil...</p>;
  if (!usuario) return <p>Perfil não encontrado.</p>;

  return (
    <div className="container py-4">
      <div className="card shadow-sm mb-4 border-0">
        <div className="card-body">
          <form onSubmit={handleSalvar}>
            <div className="row g-4 align-items-end">
              <div className="col-md-4">
                <label className="form-label fw-semibold" htmlFor="perfil-nome">Nome</label>
                <div className="form-control-plaintext">{name}</div>
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold" htmlFor="perfil-email">Email</label>
                <div className="form-control-plaintext">{email}</div>
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold" htmlFor="perfil-cpf">CPF</label>
                <IMaskInput
                  mask="000.000.000-00"
                  placeholder="000.000.000-00"
                  value={cpf}
                  className="form-control-plaintext"
                  id="perfil-cpf"
                  unmask={false}
                  readOnly
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold" htmlFor="perfil-telefone">Telefone</label>
                <IMaskInput
                  mask="(00) 00000-0000"
                  placeholder="(00) 00000-0000"
                  value={telefone}
                  onAccept={(value) => setTelefone(value)}
                  className="form-control"
                  id="perfil-telefone"
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold" htmlFor="perfil-password">
                  Nova senha (opcional)
                </label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Deixe em branco para não alterar"
                  autoComplete="new-password"
                  id="perfil-password"
                />
              </div>
              <div className="col-md-2 d-grid">
                <button
                  type="submit"
                  className="btn btn-success btn-design fw-semibold"
                >
                  Salvar
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <ModalAlert
        show={modalAlert.show}
        message={modalAlert.message}
        type={modalAlert.type}
        onClose={closeModal}
      />

      <div className="card shadow-sm mb-4 border-0">
        <div className="card-body">
          <h4 className="mb-3 d-flex align-items-center gap-2">
            <BsHouse className="me-2" size={22} />
            <span className="fw-bold">Endereços cadastrados</span>
          </h4>
          <button
            className="btn btn-primary mb-3 px-4 py-2 fw-semibold d-flex align-items-center gap-2"
            onClick={handleAddEndereco}
          >
            <BsPlus size={18} /> <span>Adicionar Endereço</span>
          </button>

          {showEnderecoForm && (
            <div className="mb-4">
              <EnderecoForm
                endereco={editandoEndereco}
                onSave={handleSaveEndereco}
                onCancel={() => setShowEnderecoForm(false)}
              />
            </div>
          )}
          {enderecos.length === 0 ? (
            <p className="text-muted">Sem endereços cadastrados.</p>
          ) : (
            <div className="row">
              {enderecos.map((end) => (
                <div
                  key={end.id ?? `${end.rua}-${end.numero}`}
                  className="col-12 col-md-6 col-lg-4 mb-3"
                >
                  <div className="card h-100 border-0 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title mb-2 fw-bold text-primary">
                        {end.rua}, {end.numero}
                      </h5>
                      <ul className="list-unstyled mb-2">
                        <li>
                          <strong>Bairro:</strong> {end.bairro}
                        </li>
                        <li>
                          <strong>Cidade:</strong> {end.cidade} - {end.estado}
                        </li>
                        <li>
                          <strong>CEP:</strong> {end.cep}
                        </li>
                        {end.complemento && (
                          <li>
                            <strong>Complemento:</strong> {end.complemento}
                          </li>
                        )}
                      </ul>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-warning fw-semibold d-flex align-items-center gap-1"
                          onClick={() => handleEditEndereco(end)}
                          title="Editar endereço"
                        >
                          <BsPencil />
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-danger fw-semibold d-flex align-items-center gap-1"
                          onClick={() => handleDeleteEndereco(end)}
                          title="Excluir endereço"
                        >
                          <BsX />
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
