import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { useNavigate } from "react-router-dom";
import { ModalAlert } from "../../components/ModalAlert";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import useCategorias from "../../services/useCategorias";


async function validarUrlImagem(url) {
  try {
    const resp = await fetch(url, { method: "HEAD" });

    if (!resp.ok) return false;

    const contentType = resp.headers.get("content-type");

    if (contentType?.startsWith("image/")) {
      return url;
    }

    return false;
  } catch {
    return false;
  }
}


export default function AdminProdutos() {
  const navigate = useNavigate();

  const { categorias } = useCategorias();

  const [produtos, setProdutos] = useState([]);
  const [codigoBarras, setCodigoBarras] = useState("");
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [estoque, setEstoque] = useState(0);
  const [categoria, setCategoria] = useState("");
  const [status, setStatus] = useState(true);
  const [valorEmPontos, setValorEmPontos] = useState(0);
  const [emEvidencia, setEmEvidencia] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [urlImagem, setUrlImagem] = useState("");
  const [urlImagemPreview, setUrlImagemPreview] = useState("");
  const [urlImagemValida, setUrlImagemValida] = useState(true);
  const [modalAlert, setModalAlert] = useState({
    show: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    if (categorias && categorias.length > 0) {
      setCategoria(categorias[0]);
    }
  }, [categorias]);

  const showModal = (message, type = "success") => {
    setModalAlert({ show: true, message, type });
  };

  const closeModal = () => {
    setModalAlert({ show: false, message: "", type: "success" });
  };

  const carregar = async () => {
    try {
      const categorias = await api.get("/produtos/categorias");
      const produtosAPI = await api.get("/produtos");
      setProdutos(produtosAPI.data);
    } catch (error) {
      console.error("Erro ao carregar Produtos:", error);
    }
  };

  const handleCriarOuAtualizar = async (e) => {
    e.preventDefault();
    try {
      if (!codigoBarras)
        return showModal("Código de barras é obrigatório", "danger");
      if (!nome.trim()) return showModal("Nome é obrigatório", "danger");
      if (!preco) return showModal("Preço é obrigatório", "danger");
      if (!validarUrlImagem(urlImagem))
        return showModal("URL da imagem inválida", "danger");

      const produto = {
        codigoBarras,
        nome,
        descricao,
        preco,
        estoque,
        categoria,
        status,
        urlImagem,
        valorEmPontos,
        emEvidencia,
      };

      if (editandoId) {
        await api.put(`/produtos/${editandoId}`, produto);
      } else {
        await api.post("/produtos", produto);
      }

      resetarFormulario();
      carregar();
    } catch (error) {
      console.error("Erro ao salvar Produto:", error);
      showModal("Erro ao salvar Produto", "danger");
    }
  };

  const handleEditar = (produto) => {
    setCodigoBarras(produto.codigoBarras);
    setNome(produto.nome);
    setDescricao(produto.descricao || "");
    setPreco(produto.preco);
    setEstoque(produto.estoque);
    setCategoria(produto.categoria);
    setStatus(produto.status);
    setUrlImagem(produto.urlImagem || "");
    setUrlImagemPreview(produto.urlImagem || "");
    setUrlImagemValida(validarUrlImagem(produto.urlImagem || ""));
    setValorEmPontos(produto.valorEmPontos || 0);
    setEmEvidencia(produto.emEvidencia || false);
    setEditandoId(produto.id);

    setTimeout(() => {
      const form = document.getElementById("form-produto");
      if (form) {
        form.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const handleExcluir = async (id) => {
    if (!window.confirm("Deseja realmente excluir este produto?")) return;
    try {
      await api.delete(`/produtos/${id}`);
      showModal("Produto excluído com sucesso!", "success");
      carregar();
    } catch (error) {
      showModal("Erro ao excluir produto", "danger");
    }
  };

  const resetarFormulario = () => {
    setCodigoBarras("");
    setNome("");
    setDescricao("");
    setPreco("");
    setEstoque(0);
    setCategoria(categorias[0]);
    setStatus(true);
    setUrlImagem("");
    setUrlImagemPreview("");
    setUrlImagemValida(true);
    setEditandoId(null);
    setValorEmPontos(0);
    setEmEvidencia(false);
  };

  useEffect(() => {
    carregar();
  }, [navigate]);

  return (
    <>
      <div className="container">
        <p className="text-center azul h2">Gestão de Produtos</p>
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <form id="form-produto" onSubmit={handleCriarOuAtualizar}>
              <h5 className="mb-3">
                {editandoId ? "Editar Produto" : "Criar Novo Produto"}
              </h5>
              <div className="row g-3 align-items-end">
                <div className="col-md-2">
                  <label className="form-label" htmlFor="prod-cod-barras">
                    Código de Barras
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Código de Barras"
                    value={codigoBarras}
                    onChange={(e) => setCodigoBarras(e.target.value)}
                    required
                    disabled={!!editandoId}
                    min="0"
                    id="prod-cod-barras"
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="prod-nome">
                    Nome
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    required
                    id="prod-nome"
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="prod-preco">
                    Preço
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Preço"
                    value={preco}
                    onChange={(e) => setPreco(e.target.value)}
                    required
                    min="0"
                    step="0.01"
                    id="prod-preco"
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="prod-estoque">
                    Estoque
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Estoque"
                    value={estoque}
                    onChange={(e) => setEstoque(e.target.value)}
                    min="0"
                    id="prod-estoque"
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="prod-pontos">
                    Pontos
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Pontos"
                    value={valorEmPontos}
                    onChange={(e) => setValorEmPontos(e.target.value)}
                    min="0"
                    id="prod-pontos"
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="prod-categoria">
                    Categoria
                  </label>
                  <select
                    className="form-select"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    id="prod-categoria"
                  >
                    {categorias.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row g-3 mt-2 align-items-center">
                <div className="col-md-2 form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={status}
                    onChange={(e) => setStatus(e.target.checked)}
                    id="checkAtivo"
                  />
                  <label className="form-check-label" htmlFor="checkAtivo">
                    Ativo
                  </label>
                </div>

                <div className="col-md-2 form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={emEvidencia}
                    onChange={(e) => setEmEvidencia(e.target.checked)}
                    id="checkEvidencia"
                  />
                  <label className="form-check-label" htmlFor="checkEvidencia">
                    Em Evidência
                  </label>
                </div>

                <div className="col-md-2 d-grid">
                  <button type="submit" className="btn btn-success btn-design">
                    {editandoId ? "Salvar" : "Criar"}
                  </button>
                </div>
              </div>

              <div className="row mt-2">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="prod-descricao">
                    Descrição
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Descrição"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    id="prod-descricao"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="prod-urlImagem">
                    URL da Imagem
                  </label>
                  <input
                    type="text"
                    className={`form-control${
                      urlImagem && !urlImagemValida ? " is-invalid" : ""
                    }`}
                    placeholder="URL da Imagem"
                    value={urlImagem}
                    onChange={(e) => {
                      setUrlImagem(e.target.value);
                      setUrlImagemPreview(e.target.value);
                      setUrlImagemValida(validarUrlImagem(e.target.value));
                    }}
                    id="prod-urlImagem"
                  />
                  {urlImagem && !urlImagemValida && (
                    <div className="invalid-feedback">
                      URL inválida ou não é uma imagem suportada.
                    </div>
                  )}
                  {urlImagemPreview && urlImagemValida && (
                    <div className="mt-2">
                      <img
                        src={urlImagemPreview}
                        alt="Pré-visualização"
                        style={{
                          maxWidth: 120,
                          maxHeight: 120,
                          border: "1px solid #ddd",
                          borderRadius: 6,
                        }}
                        onError={() => setUrlImagemValida(false)}
                      />
                    </div>
                  )}
                </div>
              </div>

              {editandoId && (
                <div className="mt-3">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={resetarFormulario}
                  >
                    Cancelar edição
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Tabela */}
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-striped table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Ativo</th>
                    <th>Cód. Barras</th>
                    <th>Nome</th>
                    <th>Descrição</th>
                    <th>Preço</th>
                    <th>Estoque</th>
                    <th>Categoria</th>
                    <th>Pontos</th>
                    <th>Evidência</th>
                    <th>Imagem</th>
                    <th>URL Imagem</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody className="table-group-divider azul">
                  {produtos.map((p) => (
                    <tr key={p.id}>
                      <td className="text-center">
                        {p.status ? (
                          <FaCheckCircle color="green" />
                        ) : (
                          <FaTimesCircle color="red" />
                        )}
                      </td>
                      <td>{p.codigoBarras}</td>
                      <td>{p.nome}</td>
                      <td
                        style={{
                          maxWidth: 180,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {p.descricao || "-"}
                      </td>
                      <td>
                        R${" "}
                        {Number(p.preco).toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td>{p.estoque}</td>
                      <td>
                        <span className="badge bg-primary">{p.categoria}</span>
                      </td>
                      <td>{p.valorEmPontos || 0}</td>
                      <td className="text-center">
                        {p.emEvidencia ? (
                          <FaCheckCircle color="gold" />
                        ) : (
                          <FaTimesCircle color="gray" />
                        )}
                      </td>
                      <td>
                        {p.urlImagem ? (
                          <img
                            src={p.urlImagem}
                            alt={p.nome}
                            className="rounded"
                            style={{
                              width: 40,
                              height: 40,
                              objectFit: "cover",
                              border: "1px solid #ddd",
                            }}
                          />
                        ) : (
                          "-"
                        )}
                      </td>
                      <td
                        style={{
                          maxWidth: 120,
                          wordBreak: "break-all",
                          fontSize: "0.85em",
                        }}
                      >
                        {p.urlImagem || "-"}
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEditar(p)}
                          >
                            Editar
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleExcluir(p.id)}
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {produtos.length === 0 && (
                    <tr>
                      <td colSpan={12} className="text-center text-muted">
                        Nenhum Produto cadastrado.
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
    </>
  );
}
