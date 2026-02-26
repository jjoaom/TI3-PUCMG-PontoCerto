import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./produtoPremium.css"; // <<< IMPORTA o arquivo CSS premium 

export default function ProductDetails() {
  const { id } = useParams();
  const [produto, setProduto] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:8080/api/produtos/${id}`)
      .then(res => res.json())
      .then(data => {
        setProduto(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erro ao buscar produto:", err);
        setLoading(false);
      });
  }, [id]);

  function adicionarAoCarrinho() {
    const carrinho = JSON.parse(localStorage.getItem("produtosSalvosLs") || "[]");

    const existe = carrinho.some(item => item.produto.id === produto.id);

    if (existe) {
      alert("Esse produto já está no carrinho!");
      return;
    }

    const novoProduto = {
      produto,
      quantidade: 1,
      selecionado: false
    };

    carrinho.push(novoProduto);
    localStorage.setItem("produtosSalvosLs", JSON.stringify(carrinho));
    window.dispatchEvent(new Event("carrinhoAtualizado"));

    alert("Produto adicionado ao carrinho!");
  }

  function badgeEstoque() {
    if (produto.estoque <= 10) {
      return <span className="badge-low">Apenas {produto.estoque} restantes!</span>;
    }
    return <span className="badge-stock">Em estoque</span>;
  }

  if (loading) return <h3 className="text-center mt-5">Carregando...</h3>;
  if (!produto) return <h3 className="text-center mt-5">Produto não encontrado</h3>;

  return (
    <div className="produto-container">
      <div className="produto-card">

        {/* Imagem */}
        <div className="produto-image-wrapper">
          <img
            src={produto.urlImagem || "https://via.placeholder.com/500"}
            alt={produto.nome}
            className="produto-image"
          />
        </div>

        {/* Infos */}
        <div className="produto-info">
          <h1 className="produto-title">
            {produto.nome} {badgeEstoque()}
          </h1>

          <p className="produto-description">
            {produto.descricao || "Sem descrição disponível."}
          </p>

          <div className="produto-price">
            R$ {produto.preco.toFixed(2).replace(".", ",")}
          </div>

          {produto.estoque > 0 ? (
            <button className="produto-btn" onClick={adicionarAoCarrinho}>
              <i className="bi bi-cart-plus"></i> Adicionar ao carrinho
            </button>
          ) : (
            <div className="produto-indisponivel">Produto indisponível</div>
          )}
        </div>
      </div>
    </div>
  );
}
