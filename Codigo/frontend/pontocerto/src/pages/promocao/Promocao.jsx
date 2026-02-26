import { useState, useEffect } from "react";
import axios from "axios";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";

export default function Promocao() {
  const [promocoes, setPromocoes] = useState([]);
  const [carrinhoLS, setCarrinhoLS] = useState(
    JSON.parse(localStorage.getItem("produtosSalvosLs")) || []
  );

  // Carregar promoções
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/promocoes")
      .then((res) => setPromocoes(res.data))
      .catch((err) => console.error("Erro ao buscar promoções:", err));
  }, []);

  const adicionarAoCarrinho = (promo) => {
  const produto = {
    id: promo.idProduto,
    nome: promo.nomeProduto,
    descricao: promo.descricao || "Sem descrição",
    preco: promo.precoPromocional,
    urlImagem: promo.imagemProduto,
  };

  // Verifica se produto já está no carrinho
  const exists = carrinhoLS.find((item) => item.produto.id === produto.id);

  if (exists) {
    alert("⚠ Este produto já está no carrinho!");
    return; // não adiciona novamente
  }

  // Adiciona produto novo ao carrinho sem alert
  const novoCarrinho = [
    ...carrinhoLS,
    { produto, quantidade: 1, selecionado: true },
  ];

  localStorage.setItem("produtosSalvosLs", JSON.stringify(novoCarrinho));
  setCarrinhoLS(novoCarrinho);

  // Atualiza ícone do carrinho no header
  window.dispatchEvent(new Event("carrinhoAtualizado"));
};


  return (
    <div style={{ padding: "24px" }}>
      <h2
        style={{
          textAlign: "center",
          fontSize: "24px",
          fontWeight: "bold",
          marginBottom: "24px",
        }}
      >
        Promoções Ponto Certo
      </h2>

      <Swiper
        spaceBetween={20}
        slidesPerView={3}
        navigation
        modules={[Navigation]}
        style={{ alignItems: "stretch" }}
      >
        {promocoes.map((promo) => (
          <SwiperSlide key={promo.idPromocao} style={{ display: "flex" }}>
            <div
              style={{
                backgroundColor: "#fff",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                borderRadius: "12px",
                padding: "16px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                flex: 1,
                height: "100%",
                minHeight: "470px",
              }}
            >
              <div>
                <img
                  src={promo.imagemProduto}
                  alt={promo.nomeProduto}
                  style={{
                    width: "100%",
                    height: "250px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginBottom: "12px",
                  }}
                />

                <h3
                  style={{
                    fontWeight: "bold",
                    fontSize: "18px",
                    marginBottom: "4px",
                  }}
                >
                  {promo.titulo}
                </h3>

                <p
                  style={{
                    color: "#555",
                    fontSize: "14px",
                    marginBottom: "4px",
                  }}
                >
                  {promo.fraseImpacto}
                </p>

                <p style={{ color: "green", fontWeight: "bold", fontSize: "16px" }}>
                  {promo.descontoPercentual
                    ? `Desconto de ${promo.descontoPercentual}%`
                    : ""}
                </p>

                <p style={{ marginTop: "8px", fontSize: "16px" }}>
                  <span style={{ textDecoration: "line-through", color: "gray" }}>
                    R$ {promo.precoOriginal.toFixed(2)}
                  </span>
                  <br />
                  <span
                    style={{
                      fontWeight: "bold",
                      color: "green",
                      fontSize: "20px",
                    }}
                  >
                    R$ {promo.precoPromocional.toFixed(2)}
                  </span>
                </p>
              </div>

              <button
                onClick={() => adicionarAoCarrinho(promo)}
                style={{
                  marginTop: "12px",
                  backgroundColor: "#1e40af",
                  color: "#fff",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  transition: "background-color 0.3s",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.backgroundColor = "#1e3a8a")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.backgroundColor = "#1e40af")
                }
              >
                🛒 Adicionar ao carrinho
              </button>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
