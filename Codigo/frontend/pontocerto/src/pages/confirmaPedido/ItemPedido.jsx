import { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

export default function ItemPedido({ item }) {
  const [produto, setProduto] = useState(null);

  useEffect(() => {
    async function carregarProduto() {
      try {
        // Verifica se o item já tem os dados completos do produto
        if (item.produto) {
          setProduto(item.produto);
        } 
        // Se for um ingrediente (receita), busca o produto pela API
        else if (item.idProduto) {
          const response = await fetch(`http://localhost:8080/api/produtos/${item.idProduto}`);
          if (!response.ok) throw new Error("Erro ao buscar produto");
          const data = await response.json();
          setProduto(data);
        }
      } catch (error) {
        console.error("Erro ao carregar produto:", error);
      }
    }

    carregarProduto();
  }, [item]);

  // enquanto os dados ainda não chegaram
  if (!produto) {
    return (
      <div
        className="border rounded p-2 mb-2 text-muted text-center"
        style={{ maxWidth: "400px" }}
      >
        Carregando produto...
      </div>
    );
  }

  // capturando os valores de forma segura
  const nome = produto.nome || "Produto sem nome";
  const imagem = produto.urlImagem;
  const preco = produto.preco ?? 0;
  const quantidade = item.quantidade ?? item.qtd ?? 1;
  const total = preco * quantidade;

  return (
    <div
      className="d-flex align-items-center border rounded p-2 mb-2"
      style={{ maxWidth: "400px" }}
    >
      {imagem && (
        <img
          src={imagem}
          alt={nome}
          className="me-2"
          style={{
            width: "50px",
            height: "50px",
            objectFit: "cover",
            borderRadius: "5px",
          }}
        />
      )}

      <div className="flex-grow-1">
        <p className="mb-1 fw-bold" style={{ fontSize: "0.9rem" }}>
          {nome}
        </p>
        <p className="mb-0" style={{ fontSize: "0.8rem" }}>
          Qtd: {quantidade} | Unit: R$ {preco.toFixed(2)}
        </p>
      </div>

      <p className="mb-0 fw-bold" style={{ fontSize: "0.9rem" }}>
        R$ {total.toFixed(2)}
      </p>
    </div>
  );
}
