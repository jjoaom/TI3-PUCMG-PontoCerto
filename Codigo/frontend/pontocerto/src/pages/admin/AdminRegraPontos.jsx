import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { BsCheck2, BsX, BsToggleOn, BsToggleOff } from "react-icons/bs";
import { ModalAlert } from "../alertas/ModalAlert";


export default function AdminRegraPontos() {

  console.log("Renderizou AdminRegraPontos");
  const [regra, setRegra] = useState(null);
  const [editando, setEditando] = useState(false);
  const [modalAlert, setModalAlert] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const showModal = (message, type = "success") =>
    setModalAlert({ show: true, message, type });
  const closeModal = () =>
    setModalAlert({ show: false, message: "", type: "success" });

  // Carregar regra
  const carregarRegra = async () => {
    try {
      const resp = await api.get("/regras-pontuacao");

      if (resp.data.length === 0) {
        setRegra({
          id: null,
          valorMinimoCompra: 0,
          pontosPorValor: 0,
          tetoMaximoPontos: 0,
          ativo: false,
          dataInicio: null,
          dataFim: null,
          
        });
        setEditando(true);
      } else {
        setRegra(resp.data[0]);
      }
    } catch (error) { 
      showModal("Erro ao carregar regra de pontuação.", "danger");
    }
  };

  // Salvar regra
  const salvarRegra = async () => {
    const inicio = regra.dataInicio ? new Date(regra.dataInicio) : null;
    const fim = regra.dataFim ? new Date(regra.dataFim) : null;

    if (!inicio) {
      showModal("A data de início é obrigatória.", "danger");
      return;
    }

    // if (isNaN(inicio.getTime())) {
    //   showModal("A data de início é inválida.", "danger");
    //   return;
    // }

    if (regra.dataFim) {
      if (isNaN(fim.getTime())) {
        showModal("A data de fim é inválida.", "danger");
        return;
      }

      if (fim < inicio) {
        showModal("A data de fim não pode ser anterior à data de início.", "danger");
        return;
      }
    }

    const agora = new Date();
    agora.setHours(0, 0, 0, 0);
    // if (inicio < agora) {
    //   showModal("A data de início não pode estar no passado.", "danger");
    //   return;
    // }

    try {
      if (regra.id) {
        const resp = await api.put(`/regras-pontuacao/${regra.id}`, regra);
        setRegra(resp.data);
        showModal("Regra atualizada com sucesso!");
      } else {
        const resp = await api.post("/regras-pontuacao", regra);
        setRegra(resp.data);
        showModal("Regra criada com sucesso!");
      }

      setEditando(false);
    } catch (error) {
      showModal("Erro ao salvar regra.", "danger");
    }
  };

  const limparRegra = () => {
  setRegra({
    id: regra.id ?? null, // mantém o ID se a regra existir
    valorMinimoCompra: 0,
    pontosPorValor: 0,
    tetoMaximoPontos: 0,
    ativo: false,
    dataInicio: null,
    dataFim: null,
    criadoEm: regra.criadoEm ?? null,
    atualizadoEm: null
  });

  setEditando(true);
  showModal("Todos os campos foram limpos. Salve para confirmar.", "warning");
  };

  // Alternar status
  const alternarAtivo = async () => {
    try {
      const novaRegra = { ...regra, ativo: !regra.ativo };
      await api.put(`/regras-pontuacao/${regra.id}`, novaRegra);
      setRegra(novaRegra);

      showModal(
        novaRegra.ativo ? "Regra ativada com sucesso!" : "Regra desativada com sucesso!",
        "success"
      );
    } catch {
      showModal("Erro ao alterar status da regra.", "danger");
    }
  };

  useEffect(() => {
    carregarRegra();
  }, []);

  if (!regra) return <div className="text-center py-5">Carregando Regra...</div>;

  return (
    <div className="container py-4" style={{ maxWidth: "700px" }}>
      <h2 className="text-center mb-4 fw-bold">⚙️ Regra de Pontuação</h2>

      {/* CARD SEM FORMULÁRIO */}
      <div className="card p-4 shadow border-0">

        {/* Valor mínimo */}
        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="regra-valor-minimo">Valor Mínimo da Compra (R$)</label>
          <input
            type="number"
            className="form-control"
            value={regra.valorMinimoCompra ?? ""}
            onChange={(e) =>
              editando &&
              setRegra({ ...regra, valorMinimoCompra: Number(e.target.value) })
            }
            disabled={!editando}
            id="regra-valor-minimo"
          />
        </div>

        {/* Pontos por valor */}
        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="regra-pontos-valor">Pontos por Valor</label>
          <input
            type="number"
            className="form-control"
            value={regra.pontosPorValor ?? ""}
            onChange={(e) =>
              editando &&
              setRegra({ ...regra, pontosPorValor: Number(e.target.value) })
            }
            disabled={!editando}
            id="regra-pontos-valor"
          />
        </div>

        {/* Teto */}
        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="regra-teto">Teto Máximo de Pontos</label>
          <input
            type="number"
            className="form-control"
            value={regra.tetoMaximoPontos ?? ""}
            onChange={(e) =>
              editando &&
              setRegra({ ...regra, tetoMaximoPontos: Number(e.target.value) })
            }
            disabled={!editando}
            id="regra-teto"
          />
        </div>

        {/* Data início */}
        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="regra-data-inicio">Data de Início</label>
          <input
            type="date"
            className="form-control"
            value={regra.dataInicio?.split("T")[0]}
            onChange={(e) =>
              editando &&
              setRegra({ ...regra, dataInicio: e.target.value + "T00:00:00" })
            }
            disabled={!editando}
            id="regra-data-inicio"
          />
        </div>

        {/* Data fim */}
        <div className="mb-4">
          <label className="form-label fw-semibold" htmlFor="regra-data-fim">Data de Fim</label>
          <input
            type="date"
            className="form-control"
            value={regra.dataFim ? regra.dataFim.split("T")[0] : ""}
            onChange={(e) =>
              editando &&
              setRegra({
                ...regra,
                dataFim: e.target.value ? e.target.value + "T00:00:00" : null,
              })
            }
            disabled={!editando}
            id="regra-data-fim"
          />
        </div>

        {/* Botões */}
        <div className="d-flex justify-content-between">
          <button
            type="button"
            className={`btn ${regra.ativo ? "btn-outline-success" : "btn-outline-danger"}`}
            onClick={alternarAtivo}
          >
            {regra.ativo ? <><BsToggleOn /> Ativa</> : <><BsToggleOff /> Inativa</>}
          </button>

          <div className="d-flex gap-2">
            {!editando && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setEditando(true)}
              >
                Editar Regra
              </button>
              
            )}

            {editando && (
              <>
                <button className="btn btn-success" onClick={salvarRegra}>
                  <BsCheck2 /> Salvar
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => setEditando(false)}
                >
                  <BsX /> Cancelar
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <ModalAlert
        show={modalAlert.show}
        message={modalAlert.message}
        type={modalAlert.type}
        onClose={closeModal}
      />
    </div>
  );
}
