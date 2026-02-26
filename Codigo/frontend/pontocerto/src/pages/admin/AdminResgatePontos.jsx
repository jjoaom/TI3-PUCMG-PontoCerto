import { useState } from "react";

export default function AdminResgatePontos() {
  const [codigo, setCodigo] = useState("");
  const [resgate, setResgate] = useState(null);
  const [erro, setErro] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mensagemStatus, setMensagemStatus] = useState("");

  const validarCodigo = async () => {
    if (!codigo.trim()) {
      setErro("Digite um código para validar.");
      return;
    }

    setErro(null);
    setResgate(null);
    setMensagemStatus("");
    setLoading(true);

    try {
      const resp = await fetch(
        `http://localhost:8080/api/resgates/codigo/${codigo}`,
        { credentials: "include" }
      );

      if (resp.status === 404) {
        setErro("Código inválido ou não encontrado.");
        setLoading(false);
        return;
      }

      const data = await resp.json();
      setResgate(data);
    } catch (err) {
      setErro("Erro ao buscar código.");
    }

    setLoading(false);
  };

  const confirmarRetirada = async () => {
    if (!resgate) return;

    setMensagemStatus("");

    try {
      const resp = await fetch(
        `http://localhost:8080/api/resgates/${resgate.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status: "ENTREGUE" }),
        }
      );

      if (!resp.ok) {
        setMensagemStatus("❌ Erro ao atualizar status.");
        return;
      }

      const atualizado = await resp.json();
      setMensagemStatus("✅ Retirada confirmada com sucesso!");
      setResgate(atualizado);
    } catch (err) {
      setMensagemStatus("❌ Falha na requisição.");
    }
  };

  return (
    <div className="container mt-5">
      <h3 className="fw-bold text-warning mb-4 display-6 text-center">
        🎁 Validação de Código de Resgate 🎉
      </h3>

      {/* INPUT + BOTÃO CENTRALIZADOS */}
      <div className="d-flex flex-column align-items-center mb-4">
        <input
          type="text"
          className="form-control form-control-lg text-uppercase shadow-sm border-2 border-primary"
          placeholder="Digite o código do resgate"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.toUpperCase())}
          style={{
            width: "100%",
            maxWidth: "450px",
            textAlign: "center",
            fontSize: "1.3rem",
            padding: "12px",
          }}
        />

        <button
          className="btn btn-primary btn-lg mt-3 px-5 shadow-sm"
          onClick={validarCodigo}
        >
          Validar Código
        </button>
      </div>

      {/* Mensagens */}
      {loading && <p className="text-warning">Validando código...</p>}
      {erro && <p className="text-danger fw-bold">{erro}</p>}
      {mensagemStatus && <p className="fw-bold">{mensagemStatus}</p>}

      {/* CARD DE RESULTADO */}
      {resgate && (
        <div className="card shadow-lg p-4 mt-4 border border-warning rounded-4 bg-light">
          <h4 className="text-success fw-bold mb-3">✔ Código encontrado!</h4>

          {/* Infos do resgate */}
          <div className="mb-3">
            <p>
              <b>ID Resgate:</b> {resgate.id}
            </p>
            <p>
              <b>Status:</b> {resgate.status}
            </p>
          </div>

          {/* CARD DO USUÁRIO */}
          <div className="bg-white shadow-sm p-3 rounded-3 mb-3 border">
            <h5 className="fw-bold text-primary mb-2">👤 Usuário</h5>
            <p>
              <b>Nome:</b> {resgate.user?.username || resgate.usuario?.nome}
            </p>
            <p>
              <b>Email:</b> {resgate.user?.email || resgate.usuario?.email}
            </p>
            <p>
              <b>CPF:</b> {resgate.user?.cpf || resgate.usuario?.cpf}
            </p>
          </div>

          {/* CARD DO PRODUTO */}
          <div className="bg-white shadow-sm p-3 rounded-3 border">
            <h5 className="fw-bold text-primary mb-2">🛒 Produto</h5>
            <p>
              <b>Nome:</b> {resgate.produto?.nome}
            </p>
            <p>
              <b>Pontos utilizados:</b> {resgate.pontosTotais}
            </p>

            {resgate.produto?.urlImagem && (
              <img
                src={resgate.produto.urlImagem}
                alt="Produto"
                style={{
                  width: "140px",
                  borderRadius: "10px",
                }}
                className="mt-2 shadow-sm"
              />
            )}
          </div>

          {/* BOTÃO */}
          {resgate.status !== "ENTREGUE" ? (
            <button
              className="btn btn-success w-100 mt-4 py-2"
              onClick={confirmarRetirada}
            >
              Confirmar Retirada
            </button>
          ) : (
            <p className="text-success fw-bold text-center mt-3">
              ✔ Este resgate já foi finalizado.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
