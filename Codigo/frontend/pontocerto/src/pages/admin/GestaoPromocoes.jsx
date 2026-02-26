import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { useNavigate } from "react-router-dom";
import { ToastAlert } from "../../components/ToastAlert";

export default function GestaoPromocoes() {
  const navigate = useNavigate();

  const [promocoes, setPromocoes] = useState([]);
  const [produtosEncontrados, setProdutosEncontrados] = useState([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);

  const [buscaNome, setBuscaNome] = useState("");
  const [titulo, setTitulo] = useState("");
  const [fraseImpacto, setFraseImpacto] = useState("");
  const [desconto, setDesconto] = useState(""); // porcentagem
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [status, setStatus] = useState(true);
  const [editandoId, setEditandoId] = useState(null);

  const [modalAlert, setModalAlert] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const showModal = (message, type = "success") => {
    setModalAlert({ show: true, message, type });
  };
  const closeModal = () => {
    setModalAlert({ show: false, message: "", type: "success" });
  };

  // Cálculo seguro do valor com desconto
  const precoOriginal = produtoSelecionado
    ? Number(produtoSelecionado.preco)
    : 0;
  const valorComDesconto = (() => {
    const pct = Number(desconto);
    if (!produtoSelecionado || !pct || isNaN(pct)) return "";
    const novo = precoOriginal * (1 - pct / 100);
    return Number(novo.toFixed(2));
  })();

  // Carregar promoções
  const carregarPromocoes = async () => {
    try {
      const res = await api.get("/promocoes");
      setPromocoes(res.data || []);
    } catch (error) {
      console.error("Erro ao carregar promoções:", error);
      showModal("Erro ao carregar promoções", "danger");
    }
  };

  // Buscar produtos pelo nome (filtro rigoroso)
  const buscarProdutosPorNome = async () => {
    if (!buscaNome || !buscaNome.trim()) {
      showModal("Digite o nome do produto para buscar", "danger");
      return;
    }

    try {
      const res = await api.get(
        `/produtos?nome=${encodeURIComponent(buscaNome.trim())}`
      );
      const encontrados = res.data || [];

      const filtrados = encontrados.filter((p) => {
        const nomeProduto = p.nome
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        const termoBusca = buscaNome
          .trim()
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return nomeProduto.includes(termoBusca);
      });

      setProdutosEncontrados(filtrados);

      if (filtrados.length === 0)
        showModal("Nenhum produto encontrado com esse nome", "danger");
      else if (filtrados.length === 1) selecionarProduto(filtrados[0]);
      else
        showModal(
          `${filtrados.length} produtos encontrados — selecione um!`,
          "success"
        );
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
      showModal("Erro ao buscar produtos", "danger");
    }
  };

  const selecionarProduto = (produto) => {
    setProdutoSelecionado(produto);
    setBuscaNome(produto.nome);
  };

  // Criar ou atualizar promoção
  const handleCriarOuAtualizar = async (e) => {
    e.preventDefault();

    if (!produtoSelecionado)
      return showModal("Selecione um produto para a promoção", "danger");
    if (!desconto || Number(desconto) <= 0 || Number(desconto) >= 100)
      return showModal("Informe um desconto válido (entre 0 e 100)", "danger");
    if (!dataFim)
      return showModal("Informe a data de término da promoção", "danger");
    if (!titulo || !titulo.trim())
      return showModal("Informe o título da promoção", "danger");

    const payload = {
      idProduto: produtoSelecionado.id,
      titulo: titulo.trim(),
      fraseImpacto: fraseImpacto.trim(),
      descontoPercentual: Number(desconto),
      dataInicio: dataInicio || new Date().toISOString().slice(0, 10),
      dataFim,
      status: !!status,
    };

    try {
      if (editandoId) {
        console.log(payload);
        await api.put(`/promocoes/${editandoId}`, payload);
        showModal("Promoção atualizada com sucesso", "success");
      } else {
        await api.post("/promocoes", payload);
        showModal("Promoção criada com sucesso", "success");
      }

      resetarFormulario();
      carregarPromocoes();
    } catch (error) {
      console.error("Erro ao salvar promoção:", error);
      showModal("Erro ao salvar promoção", "danger");
    }
  };

  const handleEditar = (p) => {
    setEditandoId(p.idPromocao);
    setTitulo(p.titulo);
    setFraseImpacto(p.fraseImpacto || "");
    setDesconto(p.descontoPercentual || "");
    setDataInicio(p.dataInicio || "");
    setDataFim(p.dataFim || "");
    setStatus(!!p.status);

    // Buscar produto selecionado
    api
      .get(`/produtos/${p.idProduto}`)
      .then((res) => selecionarProduto(res.data))
      .catch(() =>
        selecionarProduto({
          id: p.idProduto,
          nome: "Produto desconhecido",
          preco: 0,
        })
      );
  };

  const handleExcluir = async (id) => {
    if (!window.confirm("Deseja realmente excluir essa promoção?")) return;
    try {
      await api.delete(`/promocoes/${id}`);
      showModal("Promoção excluída com sucesso", "success");
      carregarPromocoes();
    } catch (error) {
      console.error("Erro ao excluir promoção:", error);
      showModal("Erro ao excluir promoção", "danger");
    }
  };

  const resetarFormulario = () => {
    setBuscaNome("");
    setProdutosEncontrados([]);
    setProdutoSelecionado(null);
    setTitulo("");
    setFraseImpacto("");
    setDesconto("");
    setDataInicio("");
    setDataFim("");
    setStatus(true);
    setEditandoId(null);
  };

  useEffect(() => {
    carregarPromocoes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  return (
    <div className="container">
      <p className="text-center h2 azul">Gestão de Promoções</p>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleCriarOuAtualizar}>
            <h5 className="mb-3">
              {editandoId ? "Editar Promoção" : "Criar Nova Promoção"}
            </h5>

            {/* Busca de produto */}
            <div className="row g-3 align-items-end mb-2">
              <div className="col-md-8">
                <label className="form-label" htmlFor="promo-busca">Buscar produto</label>
                <input
                  type="text"
                  className="form-control"
                  value={buscaNome}
                  onChange={(e) => setBuscaNome(e.target.value)}
                  placeholder="Digite o nome do produto e pressione Enter"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      buscarProdutosPorNome();
                    }
                  }}
                  id="promo-busca"
                />
              </div>
              <div className="col-md-2 d-grid">
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={buscarProdutosPorNome}
                >
                  Buscar
                </button>
              </div>
              <div className="col-md-2 d-grid">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => resetarFormulario()}
                >
                  Limpar
                </button>
              </div>
            </div>

            {/* Seleção de produto quando vários encontrados */}
            {produtosEncontrados.length > 1 && (
              <div className="row mb-3">
                <div className="col-12">
                  <div className="d-flex gap-2 flex-wrap">
                    {produtosEncontrados.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="btn btn-sm btn-outline-info"
                        onClick={() => selecionarProduto(p)}
                      >
                        {p.nome} — R${" "}
                        {Number(p.preco).toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                        })}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Formulário principal */}
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="promo-produto">Produto selecionado</label>
                <input
                  type="text"
                  className="form-control"
                  value={produtoSelecionado?.nome || ""}
                  readOnly
                  id="promo-produto"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="promo-preco-original">Preço original</label>
                <input
                  type="text"
                  className="form-control"
                  value={
                    produtoSelecionado
                      ? `R$ ${Number(produtoSelecionado.preco).toLocaleString(
                          "pt-BR",
                          { minimumFractionDigits: 2 }
                        )}`
                      : ""
                  }
                  readOnly
                  id="promo-preco-original"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="promo-desconto">% Desconto</label>
                <input
                  type="number"
                  className="form-control"
                  value={desconto}
                  onChange={(e) => setDesconto(e.target.value)}
                  min="0"
                  max="99"
                  step="0.01"
                  id="promo-desconto"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="promo-valor-desconto">Valor com desconto</label>
                <input
                  type="text"
                  className="form-control"
                  value={
                    valorComDesconto !== ""
                      ? `R$ ${Number(valorComDesconto).toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                        })}`
                      : ""
                  }
                  readOnly
                  id="promo-valor-desconto"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="promo-data-inicio">Data Início</label>
                <input
                  type="date"
                  className="form-control"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  id="promo-data-inicio"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="promo-data-fim">Data Fim</label>
                <input
                  type="date"
                  className="form-control"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  required
                  id="promo-data-fim"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="promo-titulo">Título da promoção</label>
                <input
                  type="text"
                  className="form-control"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  required
                  id="promo-titulo"
                />
              </div>
              <div className="col-md-12">
                <label className="form-label" htmlFor="promo-frase">Frase de impacto</label>
                <input
                  type="text"
                  className="form-control"
                  value={fraseImpacto}
                  onChange={(e) => setFraseImpacto(e.target.value)}
                  id="promo-frase"
                />
              </div>

              <div className="col-md-2 d-grid">
                <button type="submit" className="btn btn-success">
                  {editandoId ? "Salvar" : "Lançar promoção"}
                </button>
              </div>
              <div className="col-md-2 d-grid">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetarFormulario}
                >
                  Limpar
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Tabela de promoções */}
      <div className="card shadow-sm">
        <div className="card-body table-responsive">
          <table className="table table-striped table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Produto</th>
                <th>Título</th>
                <th>Frase</th>
                <th>Desconto</th>
                <th>Preço Original</th>
                <th>Data Início</th>
                <th>Data Fim</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {promocoes.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center text-muted">
                    Nenhuma promoção cadastrada.
                  </td>
                </tr>
              )}
              {promocoes.map((p) => {
                const expirou = p.dataFim && new Date(p.dataFim) < new Date();
                return (
                  <tr key={p.idPromocao}>
                    <td>{p.idPromocao}</td>
                    <td>{p.nomeProduto || "Desconhecido"}</td>
                    <td>{p.titulo}</td>
                    <td>{p.fraseImpacto || "-"}</td>
                    <td>{p.descontoPercentual}%</td>
                    <td>
                      R${" "}
                      {Number(p.precoOriginal || 0).toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td>{p.dataInicio || "-"}</td>
                    <td>{p.dataFim || "-"}</td>
                    <td>{p.status && !expirou ? "Ativa" : "Inativa"}</td>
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
                          onClick={() => handleExcluir(p.idPromocao)}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ToastAlert
        show={modalAlert.show}
        message={modalAlert.message}
        type={modalAlert.type}
        onClose={closeModal}
      />
    </div>
  );
}
