import { useEffect, useState } from "react";

export default function MeusCodigosResgate() {
  const [resgates, setResgates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(null);

  const carregarResgates = async () => {
    setLoading(true);
    setErro(null);

    try {
      const resp = await fetch("http://localhost:8080/api/resgates/meus", {
        method: "GET",
        credentials: "include", // cookies = enviados automaticamente
      });

      if (!resp.ok) {
        console.error("Erro ao buscar resgates:", resp.status);
        setErro("Não foi possível carregar os códigos de resgate.");
        setLoading(false);
        return;
      }

      const dados = await resp.json();
      setResgates(dados);
    } catch (error) {
      console.error("Erro ao buscar resgates:", error);
      setErro("Erro inesperado ao buscar resgates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarResgates();
  }, []);

  return (
    <div style={{ padding: "20px", marginTop: "20px" }}>
      <h2 className="fw-bold mb-3">Meus Códigos de Resgate</h2>

      {loading && <p>Carregando...</p>}
      {erro && <p style={{ color: "red" }}>{erro}</p>}

      {resgates.length === 0 && !loading ? (
        <p>Você ainda não possui códigos de resgate.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          {resgates.map((r) => {
            const cor =
              r.status === "PENDENTE" ? "#ffe58f" : "#b7f5b7";

            return (
              <div
                key={r.id}
                style={{
                  display: "flex",
                  gap: "15px",
                  alignItems: "center",
                  padding: "15px",
                  background: cor,
                  borderRadius: "10px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                }}
              >
                <img
                  src={r.produto.urlImagem}
                  alt={r.produto.nome}
                  width="90"
                  height="90"
                  style={{
                    borderRadius: "8px",
                    objectFit: "cover",
                  }}
                />

                <div>
                  <h5 style={{ marginBottom: "6px" }}>{r.produto.nome}</h5>
                  <p style={{ margin: 0 }}>
                    Código de Retirada: <strong>{r.codigoRetirada}</strong>
                  </p>
                  <p style={{ margin: 0 }}>
                    Status: <strong>{r.status}</strong>
                  </p>
                  <p style={{ margin: 0 }}>
                    Pontos Resgatados: <strong>{r.pontosTotais}</strong>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        onClick={carregarResgates}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          borderRadius: "8px",
          border: "none",
          background: "#007bff",
          color: "white",
          cursor: "pointer",
        }}
      >
        Atualizar Códigos
      </button>
    </div>
  );
}
