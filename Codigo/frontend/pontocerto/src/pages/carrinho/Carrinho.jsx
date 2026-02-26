import { useEffect, useState } from "react";
import ItemCarrinho from "../../components/ItemCarrinho";
import { useNavigate } from "react-router-dom";
import ConfirmaPedido from "../confirmaPedido/ConfirmaPedido";
import { isAuthenticated } from "../../services/auth.js";

export default function Carrinho() {
  const [produtosSalvosLS, setProdutosSalvosLS] = useState([]);
  const [produtosSelecionados, setProdutosSelecionados] = useState([]);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const produtos = localStorage.getItem("produtosSalvosLs");
    if (produtos) {
      const produtosParse = JSON.parse(produtos);
      setProdutosSalvosLS(produtosParse);

      const selecionados = produtosParse.filter((item) => item.selecionado);
      setProdutosSelecionados(selecionados);
    }
  }, []);

  const atualizarItens = (novosItens) => {
    setProdutosSalvosLS(novosItens);
    localStorage.setItem("produtosSalvosLs", JSON.stringify(novosItens));
  };

  const handleSelectChange = (produtoId, selecionado) => {
    const novosItens = produtosSalvosLS.map((item) =>
      item.produto.id === produtoId ? { ...item, selecionado } : item
    );
    setProdutosSalvosLS(novosItens);
    const selecionados = novosItens.filter((item) => item.selecionado);
    setProdutosSelecionados(selecionados);
    localStorage.setItem("produtosSalvosLs", JSON.stringify(novosItens));
  };

  const totalSelecionados = produtosSelecionados.reduce(
    (acc, item) => acc + item.quantidade * item.produto.preco,
    0
  );

  const validaUserPedido = async () => {
    if (produtosSelecionados.length !== 0) {
      const userLogado = await isAuthenticated();
      if (userLogado) {
        navigate("/confirma-pedido");
      } else {
        navigate("/login");
      }
    } else {
      alert("!!SELECIONE PELO MENOS UM PRODUTO!!");
    }
  };
const limparCarrinho = () => {
  localStorage.removeItem("produtosSalvosLs");
  setProdutosSalvosLS([]);
  setProdutosSelecionados([]);
  setShowConfirmClear(false);

  // Atualiza o header para caso o carrinho seja limpado, deixe de mostrar quantidades de produtos no icone carrinho //
  window.dispatchEvent(new Event("carrinhoAtualizado"));
};


  return (
    <div className="container mt-5">
      <div className="row">
        {/* Lista de itens */}
        <div className="col-lg-8 mb-4">
          <div className="d-flex flex-column gap-3">
            {produtosSalvosLS.length === 0 && <p>Seu carrinho está vazio.</p>}
            {produtosSalvosLS.map((item) => (
              <ItemCarrinho
                key={item.produto.id}
                item={item}
                onUpdate={atualizarItens}
                onSelectChange={handleSelectChange}
              />
            ))}

            {/* Botão de limpar carrinho */}
            {produtosSalvosLS.length > 0 && (
              <button
                className="btn btn-outline-danger mt-3"
                onClick={() => setShowConfirmClear(true)}
              >
                🗑️ Limpar Carrinho
              </button>
            )}
          </div>
        </div>

        {/* Box lateral resumo */}
        <div className="col-lg-4">
          <div className="card p-3 bg-light shadow-sm">
            <h5 className="card-title">Resumo da Compra</h5>
            <p className="card-text">
              Produtos no carrinho: {produtosSalvosLS.length}
            </p>
            <p className="card-text">
              Produtos selecionados: {produtosSelecionados.length}
            </p>
            <p className="card-text fw-bold fs-5 text-success">
              Total: R$ {totalSelecionados.toFixed(2)}
            </p>
            <button
              className="btn btn-warning text-dark w-100 mt-3 shadow-sm"
              onClick={validaUserPedido}
            >
              Finalizar Pedido
            </button>
          </div>
        </div>
      </div>

      {/* Modal de confirmação com fundo translúcido */}
      {showConfirmClear && (
        <div
          className="custom-modal-overlay"
          onClick={() => setShowConfirmClear(false)}
        >
          <div
            className="custom-modal-content shadow"
            onClick={(e) => e.stopPropagation()} // impede que clique dentro feche
          >
            <h5 className="modal-title text-danger mb-3">Limpar Carrinho</h5>
            <p className="text-dark">
              Tem certeza de que deseja remover todos os itens do carrinho?
            </p>
            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                className="btn btn-secondary"
                onClick={() => setShowConfirmClear(false)}
              >
                Cancelar
              </button>
              <button className="btn btn-danger" onClick={limparCarrinho}>
                Sim, limpar tudo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}