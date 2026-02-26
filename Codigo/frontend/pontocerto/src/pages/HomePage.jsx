import React, { useEffect, useState } from "react";
import Banner from "../components/Banner";
import ProductCarousel from "../components/ProductCarousel";

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [bannerMessage, setBannerMessage] = useState(null); // Mensagem do banner

  useEffect(() => {
    fetchProdutos();
    fetchRegras();
  }, []);

  // ---------------------------------------------------
  // BUSCA DE PRODUTOS EM DESTAQUE (somente ativos)
  // ---------------------------------------------------
  const fetchProdutos = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/produtos");
      if (!response.ok) throw new Error("Erro ao buscar produtos");

      const data = await response.json();

      // Filtra apenas produtos ativos
      const produtosAtivos = data.filter((prod) => prod.status === true);

      // Embaralha usando Fisher–Yates
      function shuffleSecure(array) {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
          // gera índice aleatório criptograficamente seguro
          const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
      }

      const produtosSortidos = shuffleSecure(produtosAtivos).slice(0, 6);

      setFeatured(produtosSortidos);
    } catch (error) {
      console.error("Erro ao carregar produtos:", error.message);
    }
  };

  // ---------------------------------------------------
  // BUSCA AUTOMÁTICA DAS REGRAS DE PONTUAÇÃO
  // ---------------------------------------------------
  const fetchRegras = async () => {
    try {
      const response = await fetch(
        "http://localhost:8080/api/regras-pontuacao"
      );
      if (!response.ok) throw new Error("Erro ao buscar regras");

      const data = await response.json();

      // Procura regra ativa
      const regraAtiva = data.find((regra) => regra.ativo === true);

      if (regraAtiva) {
        const { valorMinimoCompra, pontosPorValor, tetoMaximoPontos } =
          regraAtiva;

        const mensagem = `💳 Compras acima de R$ ${valorMinimoCompra.toFixed(
          2
        )} acumulam ${pontosPorValor} pontos.Não perca!🎁 Resgate seus pontos em troca de produtos elegíveis!`;

        setBannerMessage(mensagem);
      } else {
        setBannerMessage(null);
      }
    } catch (error) {
      console.error("Erro ao buscar regras:", error.message);
    }
  };

  return (
    <div
      style={{
        background: "linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%)",
        minHeight: "100vh",
        paddingBottom: "3rem",
      }}
    >
      {/* BANNER AUTOMÁTICO DE REGRAS */}
      {bannerMessage && (
        <div
          style={{
            background: "linear-gradient(90deg, #ff9800, #ff5722)",
            color: "white",
            textAlign: "center",
            padding: "1rem 0",
            fontWeight: "700",
            fontSize: "1.3rem",
            letterSpacing: "0.5px",
            position: "relative",
            overflow: "hidden",
            textShadow: "0 1px 4px rgba(0,0,0,0.4)",
          }}
        >
          <span style={{ position: "relative", zIndex: 2 }}>
            {bannerMessage}
          </span>

          {/* Efeito de brilho animado */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "-40%",
              width: "40%",
              height: "100%",
              background:
                "linear-gradient(120deg, rgba(255,255,255,0.45), transparent)",
              animation: "shine 3s infinite linear",
            }}
          ></div>

          <style>
            {`
              @keyframes shine {
                0% { left: -40%; }
                50% { left: 120%; }
                100% { left: 120%; }
              }
            `}
          </style>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <div className="container text-center py-5">
        <div className="row justify-content-center mb-5">
          <div className="col-12 col-md-10">
            <div
              style={{
                borderRadius: "1rem",
                overflow: "hidden",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            >
              <Banner />
            </div>
          </div>
        </div>

        {/* CHAMADA DE AÇÃO */}
        <div
          className="d-flex flex-column flex-md-row align-items-center justify-content-between text-center p-4 mb-5"
          style={{
            background: "linear-gradient(90deg, #ff6f61, #ff3b3b)",
            borderRadius: "1rem",
            color: "white",
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          }}
        >
          <div
            className="d-flex align-items-center justify-content-center mb-3 mb-md-0"
            style={{ gap: "1rem", flexWrap: "wrap" }}
          >
            <span style={{ fontSize: "1.8rem" }}>🛍️</span>
            <h2
              style={{
                margin: 0,
                fontWeight: "700",
                fontSize: "1.6rem",
                textShadow: "0 1px 4px rgba(0,0,0,0.3)",
              }}
            >
              Confira já nossos produtos!
            </h2>
            <span style={{ fontSize: "1.8rem" }}>🔥</span>
          </div>

          <button
            className="btn btn-light fw-semibold"
            style={{
              borderRadius: "50px",
              padding: "0.6rem 1.5rem",
              color: "#ff3b3b",
              fontSize: "1rem",
              boxShadow: "0 3px 6px rgba(0,0,0,0.15)",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "#ff3b3b";
              e.target.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#fff";
              e.target.style.color = "#ff3b3b";
            }}
            onClick={() => (window.location.href = "/produtos")}
          >
            Ver Todos os Produtos →
          </button>
        </div>

        {/* PRODUTOS EM DESTAQUE */}
        {featured.length > 0 && (
          <div
            className="card border-0 shadow-lg p-4"
            style={{
              borderRadius: "1.5rem",
              backgroundColor: "#fff",
            }}
          >
            <h2
              className="mb-4 fw-bold"
              style={{
                color: "#004aad",
                fontSize: "1.8rem",
                letterSpacing: "0.5px",
              }}
            >
              Produtos em Destaque
            </h2>

            <ProductCarousel products={featured} />
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
