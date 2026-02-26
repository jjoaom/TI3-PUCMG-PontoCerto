import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { BsPlus, BsPencil, BsTrash, BsCheck2, BsX, BsBag } from "react-icons/bs";
import { ModalAlert } from "../alertas/ModalAlert";
import { useNavigate } from "react-router-dom";

export default function MinhasReceitas() {
  const [titulo, setTitulo] = useState("");
  const [produtoBusca, setProdutoBusca] = useState("");
  const [produtosFiltrados, setProdutosFiltrados] = useState([]);
  const [ingredientes, setIngredientes] = useState([]);
  const [receitas, setReceitas] = useState([]);
  const [editando, setEditando] = useState(null);
  const [modalAlert, setModalAlert] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const navigate = useNavigate();

  const showModal = (message, type = "success") =>
    setModalAlert({ show: true, message, type });
  const closeModal = () =>
    setModalAlert({ show: false, message: "", type: "success" });

  
  const buscarProduto = async (termo) => {
    if (termo.length < 2) return setProdutosFiltrados([]);
    try {
      const resp = await api.get(`/produtos/busca?nome=${termo}`);
      setProdutosFiltrados(resp.data);
    } catch {
      setProdutosFiltrados([]);
    }
  };

  
  const adicionarIngrediente = (produto) => {
    if (ingredientes.some((i) => i.produto.id === produto.id)) {
      showModal("Produto já adicionado na receita.", "warning");
      return;
    }
    setIngredientes([...ingredientes, { produto, quantidade: 1 }]);
    setProdutoBusca("");
    setProdutosFiltrados([]);
  };

  const removerIngrediente = (idProduto) => {
    setIngredientes(ingredientes.filter((i) => i.produto.id !== idProduto));
  };

  const alterarQuantidade = (idProduto, qtd) => {
    setIngredientes(
      ingredientes.map((i) =>
        i.produto.id === idProduto ? { ...i, quantidade: qtd } : i
      )
    );
  };


  const carregarReceitas = async () => {
    try {
      const resp = await api.get("/receitas");
      const receitasNormalizadas = resp.data.map((r) => ({
        ...r,
        ingredientes: r.ingredientes.map((i) => ({
          produto: { id: i.idProduto, nome: i.nomeProduto },
          quantidade: i.quantidade,
        })),
      }));
      setReceitas(receitasNormalizadas);
    } catch {
      showModal("Erro ao carregar receitas", "danger");
    }
  };


  const salvarReceita = async (e) => {
    e.preventDefault();
    if (!titulo.trim() || ingredientes.length === 0) {
      showModal("Preencha o título e adicione ao menos um produto.", "warning");
      return;
    }

    const dados = {
      titulo,
      ingredientes: ingredientes.map((i) => ({
        idProduto: i.produto.id,
        quantidade: i.quantidade,
      })),
    };

    try {
      if (editando) {
        await api.put(`/receitas/${editando.idReceita}`, dados);
        showModal("Receita atualizada com sucesso!");
      } else {
        await api.post("/receitas", dados);
        showModal("Receita criada com sucesso!");
      }
      setTitulo("");
      setIngredientes([]);
      setEditando(null);
      carregarReceitas();
    } catch {
      showModal("Erro ao salvar receita.", "danger");
    }
  };


  const editarReceita = (r) => {
    setEditando(r);
    setTitulo(r.titulo);

    // 🔧 Normaliza ingredientes para o formato usado no front
    const ingredientesNormalizados = (r.ingredientes || []).map((i) => ({
      produto: {
        id: i.idProduto || i.produto?.id,
        nome: i.nomeProduto || i.produto?.nome || "Produto desconhecido",
      },
      quantidade: i.quantidade,
    }));

    setIngredientes(ingredientesNormalizados);
  };

 
  const excluirReceita = async (id) => {
    if (!window.confirm("Deseja realmente excluir esta receita?")) return;
    try {
      await api.delete(`/receitas/${id}`);
      showModal("Receita excluída com sucesso!");
      carregarReceitas();
    } catch {
      showModal("Erro ao excluir receita.", "danger");
    }
  };
  const comprarReceita = (receita) =>{
    navigate("/confirma-pedido", { state: { receita } });
  }


  useEffect(() => {
    carregarReceitas();
  }, []);

  return (
    <div
      className="container py-4"
      style={{
        background: "#f9fbfd",
        borderRadius: "12px",
      }}
    >
      <h2
        className="text-center mb-4 fw-bold"
        style={{ color: "#0056b3", letterSpacing: "0.5px" }}
      >
        {editando ? "✏️ Editar Receita" : "🍳 Criar Nova Receita"}
      </h2>

      {/* Formulário */}
      <form
        onSubmit={salvarReceita}
        className="card p-3 mb-4 shadow border-0"
        style={{ backgroundColor: "#ffffff" }}
      >
        <div className="mb-3">
          <label className="form-label fw-semibold text-primary" htmlFor="receita-titulo">
            Título da Receita
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="Ex: Bolo de Chocolate"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            id="receita-titulo"
          />
        </div>

        {/* Campo de busca */}
        <div className="mb-3 position-relative">
          <label className="form-label fw-semibold text-primary" htmlFor="receita-busca-produto">
            Adicionar Produto
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar produto..."
            value={produtoBusca}
            onChange={(e) => {
              setProdutoBusca(e.target.value);
              buscarProduto(e.target.value);
            }}
            id="receita-busca-produto"
          />
          {produtosFiltrados.length > 0 && (
            <ul
              className="list-group position-absolute w-100 shadow-sm"
              style={{ zIndex: 5 }}
            >
              {produtosFiltrados.map((p) => (
                <li
                  key={p.id}
                  className="list-group-item list-group-item-action"
                  style={{ cursor: "pointer" }}
                  onClick={() => adicionarIngrediente(p)}
                >
                  {p.nome} -{" "}
                  <span className="text-success fw-bold">
                    R$ {p.preco?.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Ingredientes */}
        {ingredientes.length > 0 && (
          <div className="mb-3">
            <h5 className="fw-bold mb-2 text-primary">
              Ingredientes adicionados
            </h5>
            <div className="table-responsive">
              <table className="table table-striped table-hover align-middle">
                <thead className="table-primary">
                  <tr>
                    <th>Produto</th>
                    <th>Quantidade</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {ingredientes.map((i, idx) => (
                    <tr key={`${i.produto.id}-${idx}`}>
                      <td className="fw-semibold text-dark">
                        {i.produto.nome || "Produto"}
                      </td>
                      <td style={{ width: "150px" }}>
                        <input
                          type="number"
                          min="1"
                          value={i.quantidade}
                          onChange={(e) =>
                            alterarQuantidade(
                              i.produto.id,
                              parseInt(e.target.value)
                            )
                          }
                          className="form-control text-center"
                          aria-label={`Quantidade do produto ${i.produto.nome || ''}`}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => removerIngrediente(i.produto.id)}
                        >
                          <BsTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Botões */}
        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-success d-flex align-items-center gap-1">
            <BsCheck2 /> {editando ? "Salvar Alterações" : "Salvar Receita"}
          </button>
          {editando && (
            <button
              type="button"
              className="btn btn-secondary d-flex align-items-center gap-1"
              onClick={() => {
                setEditando(null);
                setTitulo("");
                setIngredientes([]);
              }}
            >
              <BsX /> Cancelar
            </button>
          )}
        </div>
      </form>

      {/* Listagem */}
      <h2
        className="text-center mb-4 fw-bold"
        style={{ color: "#0056b3", letterSpacing: "0.5px" }}
      >
         Minhas Receitas
      </h2>

      <div className="table-responsive card shadow border-0">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-primary">
            <tr>
              <th>Título</th>
              <th>Data de Criação</th>
              <th>Qtd. Ingredientes</th>
              <th className="text-end">Ações</th>
            </tr>
          </thead>
          <tbody>
            {receitas.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-muted py-3">
                  Nenhuma receita cadastrada.
                </td>
              </tr>
            ) : (
              receitas.map((r) => (
                <tr key={r.idReceita}>
                  <td className="fw-semibold">{r.titulo}</td>
                  <td>
                    {r.dataCriacao
                      ? new Date(r.dataCriacao).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>{r.ingredientes?.length || 0}</td>
                  <td className="text-end">
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => editarReceita(r)}
                    >
                      <BsPencil />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => excluirReceita(r.idReceita)}
                    >
                      <BsTrash />
                    </button>
                    
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => comprarReceita(r)}
                    >
                      <BsBag />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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
