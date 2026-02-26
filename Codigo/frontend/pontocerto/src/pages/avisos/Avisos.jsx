import React, { useState, useEffect } from "react";
import { api } from "../../services/api";
import { Card, Spinner } from "react-bootstrap";
import { Megaphone, Info } from "lucide-react";

const Noticias = () => {
  const [avisos, setAvisos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const carregar = async () => {
      try {
        const resposta = await api.get("/avisos");
        setAvisos(resposta.data);
      } catch (error) {
        console.error("Erro ao carregar avisos:", error);
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, []);

  // Define cor de acordo com o tipo de aviso
  const getCorPorTipo = (tipo) => {
    switch (tipo) {
      case "importante":
        return "#ff9f43";
      case "cotidiano":
        return "#0d6efd"; 
      default:
        return "#6c757d"; 
    }
  };

  return (
    <div className="container py-5">
      {/* Cabeçalho */}
      <div className="text-center mb-5">
        <h2 className="fw-bold text-primary d-flex justify-content-center align-items-center gap-2">
          <Megaphone size={28} /> Avisos e Notícias
        </h2>
        <p className="text-muted">
          Fique por dentro das últimas atualizações e comunicados!
        </p>
      </div>

      {/* Estado de carregamento */}
      {carregando && (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Carregando avisos...</p>
        </div>
      )}

      {/* Caso não tenha avisos */}
      {!carregando && avisos.length === 0 && (
        <div className="text-center p-5 bg-light rounded shadow-sm">
          <Info size={32} className="text-secondary mb-2" />
          <p className="text-secondary fs-5">
            Nenhum aviso disponível no momento!
          </p>
        </div>
      )}

      {/* Lista de avisos */}
      <div className="d-flex flex-column gap-4">
        {avisos.map((aviso) => {
          const cor = getCorPorTipo(aviso.tipo);
          return (
            <Card
              key={aviso.id}
              className="shadow-lg border-0 hover-card text-white"
              style={{
                background: `linear-gradient(135deg, ${cor}, ${cor}cc)`,
                transition: "all 0.3s ease",
              }}
            >
              <Card.Body>
                <Card.Title className="fw-bold fs-5 mb-2 d-flex align-items-center gap-2">
                  <Megaphone size={20} />
                  {aviso.titulo}
                </Card.Title>
                <Card.Text className="mb-3">{aviso.conteudo}</Card.Text>
                <small className="text-light opacity-75">
                  🕒 Publicado em:{" "}
                  {new Date(aviso.dataPublicacao).toLocaleString()}
                </small>
              </Card.Body>
            </Card>
          );
        })}
      </div>

      {/* Estilos adicionais */}
      <style jsx>{`
        .hover-card:hover {
          transform: translateY(-5px) scale(1.02);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
        }
      `}</style>
    </div>
  );
};

export default Noticias;