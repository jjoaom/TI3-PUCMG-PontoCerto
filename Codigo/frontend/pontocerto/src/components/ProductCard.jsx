import { useNavigate } from "react-router-dom";

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  function verificaItemNoCarrinho(produto) {
    const listaProdutosSalvosLs = JSON.parse(localStorage.getItem("produtosSalvosLs") || "[]");
    return listaProdutosSalvosLs.some(item => item.produto.id === produto.id);
  }

  function salvaProdutoCarrinhoLS(produto) {
    const listaProdutosSalvosLs = JSON.parse(localStorage.getItem("produtosSalvosLs") || "[]");

    if (verificaItemNoCarrinho(produto)) {
      alert("SEU CARRINHO JÁ TEM ESSE ITEM! :)");
    } else {
      const novoProdutoLs = {
        produto,
        quantidade: 1,
        selecionado: false
      };
      listaProdutosSalvosLs.push(novoProdutoLs);
      localStorage.setItem("produtosSalvosLs", JSON.stringify(listaProdutosSalvosLs));
    }

    window.dispatchEvent(new Event("carrinhoAtualizado"));
  }

  function avisoEstoqueBaixo(produto) {
    if (produto.estoque <= 10) {
      return (
        <span
          className="badge bg-success position-absolute top-0 end-0 m-2 shadow-sm"
          style={{ fontSize: "0.8rem", borderRadius: "8px" }}
        >
          {product.estoque} em estoque
        </span>
      );
    } else {
      return (
        <span
          className="badge bg-success position-absolute top-0 end-0 m-2 shadow-sm"
          style={{ fontSize: "0.8rem", borderRadius: "8px" }}
        >
          Compre já!
        </span>
      );
    }
  }

  function verificaEstoque(produto) {
    if (produto.estoque === 0) {
      return (
        <div
          className="alert alert-danger text-center shadow-sm d-flex align-items-center justify-content-center gap-2 mt-2"
          style={{
            borderRadius: "10px",
            fontSize: "0.9rem",
            backgroundColor: "#ffe5e5",
            color: "#b30000",
            border: "1px solid #f5c2c7",
          }}
        >
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span><strong>Produto indisponível</strong></span>
        </div>
      );
    } else {
      return (
        <button
          className="btn btn-warning text-dark mt-auto shadow-sm fw-semibold"
          onClick={(e) => {
            e.stopPropagation(); // impede abrir a página ao clicar no botão
            salvaProdutoCarrinhoLS(produto);
          }}
          style={{
            borderRadius: "12px",
            transition: "all 0.2s ease-in-out",
            padding: "10px 14px",
            fontSize: "0.95rem",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          }}
          onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.target.style.transform = "scale(1.0)")}

        >
          <i className="bi bi-cart-plus me-2"></i>
          Adicionar ao carrinho
        </button>
      );
    }
  }

  return (
    <div className="col mb-4">
      <div
        className="card h-100 border-0 shadow-sm"
        style={{
          borderRadius: "16px",
          transition: "transform 0.25s ease, box-shadow 0.25s ease",
          overflow: "hidden",
          position: "relative",
          cursor: "pointer"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.03)";
          e.currentTarget.style.boxShadow = "0 6px 20px rgba(0, 0, 0, 0.15)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 3px 10px rgba(0, 0, 0, 0.1)";
        }}
        onClick={() => navigate(`/produto/${product.id}`)}
      >

        {/* Badge de estoque */}
        <div>{avisoEstoqueBaixo(product)}</div>

        <img
          src={product.urlImagem || "https://via.placeholder.com/300"}
          className="card-img-top"
          alt={product.nome}
          style={{
            objectFit: "cover",
            height: "220px",
            borderTopLeftRadius: "16px",
            borderTopRightRadius: "16px",
          }}
        />

        <div className="card-body d-flex flex-column bg-white p-3">
          <h5
            className="card-title text-truncate mb-2"
            title={product.nome}
            style={{
              color: "#0d6efd",
              fontWeight: "600",
              fontSize: "1.05rem",
            }}
          >
            {product.nome}
          </h5>

          <p
            className="card-text text-muted text-truncate mb-2"
            title={product.descricao}
            style={{ fontSize: "0.9rem" }}
          >
            {product.descricao || "Sem descrição"}
          </p>

          <p
            className="card-text fw-bold mb-3"
            style={{
              color: "#198754",
              fontSize: "1.25rem",
              textShadow: "0 1px 1px rgba(0,0,0,0.1)",
            }}
          >
            R$ {product.preco.toFixed(2).replace(".", ",")}
          </p>

          <div>{verificaEstoque(product)}</div>
        </div>
      </div>
    </div>
  );
}
