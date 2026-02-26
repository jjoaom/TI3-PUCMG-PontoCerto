import React, { useEffect, useState } from "react";
import {api} from "../services/api";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

export default function Banner() {
  const [produtos, setProdutos] = useState([]);

  const carregar = async () => {
    try {
      const produtosAPI = await api.get("/produtos");
      setProdutos(produtosAPI.data);
    } catch (error) {
      console.error("Erro ao carregar Produtos:", error);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  return (
    <>
      <div
        id="carouselExampleIndicators"
        className="carousel slide"
        data-bs-ride="carousel"
      >
        <div className="carousel-inner">
          {produtos.map((p, index) => (
            <div
              className={`carousel-item ${index === 0 ? "active" : ""}`}
              key={p.id || index}
            >
              <div
                style={{
                  height: "400px",
                  overflow: "hidden",
                  borderRadius: "8px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                }}
              >
                <img
                  src={p.urlImagem}
                  alt={p.nome}
                  className="d-block w-100"
                  style={{
                    height: "100%",
                    width: "100%",
                    objectFit: "cover",
                    objectPosition: "center",
                    transition: "transform 0.5s ease",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <button
          className="carousel-control-prev"
          type="button"
          data-bs-target="#carouselExampleIndicators"
          data-bs-slide="prev"
          style={{ width: "5%" }}
        >
          <IoIosArrowBack size={40} color="#003b8b" />
          <span className="visually-hidden">Previous</span>
        </button>

        <button
          className="carousel-control-next"
          type="button"
          data-bs-target="#carouselExampleIndicators"
          data-bs-slide="next"
          style={{ width: "5%" }}
        >
          <IoIosArrowForward size={40} color="#003b8b" />
          <span className="visually-hidden">Next</span>
        </button>
      </div>
    </>
  );
}
