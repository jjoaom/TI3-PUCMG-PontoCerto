import { useEffect, useState } from "react";
import { ModalAlert } from "../../components/ModalAlert"; // <--- AVISO

export default function ResgatePontos() {
  const [usuario, setUsuario] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);

  const [alertData, setAlertData] = useState({
    show: false,
    message: "",
    type: "warning",
  });

  const abrirAlert = (msg, type = "warning") => {
    setAlertData({
      show: true,
      message: msg,
      type: type,
    });
  };

  const fecharAlert = () => {
    setAlertData({ ...alertData, show: false });
  };

  useEffect(() => {
    buscarUsuarioLogado();
    buscarProdutos();
  }, []);

  const buscarUsuarioLogado = async () => {
    try {
      const resp = await fetch("http://localhost:8080/api/users/me", {
        method: "GET",
        credentials: "include",
      });

      if (!resp.ok) {
        console.error("Erro ao buscar usuário:", resp.status);
        return;
      }

      const user = await resp.json();
      console.log("Usuário logado:", user);
      setUsuario(user);
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
    }
  };

  const buscarProdutos = async () => {
    try {
      const resp = await fetch("http://localhost:8080/api/produtos/evidencia");
      const data = await resp.json();
      setProdutos(data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  const abrirModalResgate = (produto) => {
    setProdutoSelecionado(produto);
    setShowConfirmModal(true);
  };

  // 🔥 VALIDAR E ENVIAR RESGATE
  const confirmarResgate = async () => {
    if (!usuario || !produtoSelecionado) return;

    const pontosUsuario = usuario.pontos;
    const pontosProduto = produtoSelecionado.valorEmPontos;

    // ❌ Não tem pontos suficientes
    if (pontosUsuario < pontosProduto) {
      abrirAlert(
        `Você não possui pontos suficientes!  
        Pontos necessários: ${pontosProduto}  
        Seus pontos: ${pontosUsuario}`,
        "danger"
      );

      setShowConfirmModal(false);
      return;
    }

    // ✔ Tem pontos → pode enviar para o backend
    try {
      const resp = await fetch("http://localhost:8080/api/resgates/solicitar", {
        method: "POST",
        credentials: "include", // ENVIA O TOKEN DO COOKIE
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          produtoId: produtoSelecionado.id,
        }),
      });

      if (!resp.ok) {
        abrirAlert("Erro ao solicitar resgate!", "danger");
        return;
      }

      setShowConfirmModal(false);

      setTimeout(() => {
        abrirAlert(
          `🎉 Resgate realizado com sucesso!  
          Você gastou ${produtoSelecionado.valorEmPontos} pontos.`,
          "success"
        );
      }, 150);

      // Atualizar usuário (pontos novos)
      buscarUsuarioLogado();

    } catch (err) {
      console.error("Erro ao realizar resgate:", err);
      abrirAlert("Erro inesperado ao realizar resgate!", "danger");
    }
  };

  const calcularNivel = () => {
    if (!usuario) return "";

    const pts = usuario.pontos;

    if (pts <= 5) return "Bronze";
    if (pts <= 15) return "Prata";
    return "Ouro";
  };

  const nivel = calcularNivel();

  return (
    <div className="container mt-5">

      {usuario && (
        <div className="pontos-header mt-4 mb-4 shadow-sm">
          <div className="row align-items-center">

            {/* Esquerda: Nome do usuário */}
            <div className="col-md-4 text-center text-md-start">
              <p className="m-0 fw-bold text-dark">Bem-vindo,</p>
              <h4 className="fw-bold text-dark">{usuario.username}</h4>
            </div>

            {/* Centro: Quantidade de pontos */}
            <div className="col-md-4 text-center">
              <p className="m-0 text-dark fw-semibold">Você tem</p>

              <h1 className="pontos-valor">{usuario.pontos} pts</h1>

              <span className={`nivel-badge nivel-${nivel.toLowerCase()}`}>
                🏆 Nível {nivel}
              </span>
            </div>

            {/* Direita: Informações extras */}
            <div className="col-md-4 text-center text-md-end">
              <p className="text-dark m-0 fw-semibold">
                Continue acumulando para trocar por produtos 👇
              </p>
            </div>

          </div>
        </div>
      )}

      <h3 className="mb-4 fw-bold text-primary">Produtos para Resgate</h3>

      {/* LISTA DE PRODUTOS */}
      <div className="d-flex flex-column gap-3">
        {produtos.map((p) => (
          <div
            className="card p-3 d-flex flex-row align-items-center shadow-sm"
            key={p.id}
          >
            <img
              src={p.urlImagem}
              alt={p.nome}
              className="img-thumbnail me-3"
              style={{ width: "90px", height: "90px", objectFit: "cover" }}
            />

            <div className="flex-grow-1">
              <h5 className="text-primary">{p.nome}</h5>
              <small className="text-muted">{p.descricao}</small>

              <p className="mt-2 mb-0 fw-bold text-success">
                R$ {p.preco.toFixed(2)}
              </p>

              <p className="mb-0 text-warning fw-bold">
                🔶 Custa {p.valorEmPontos} pontos
              </p>
            </div>

            <button
              className="btn btn-success shadow-sm"
              onClick={() => abrirModalResgate(p)}
            >
              💚 Resgatar
            </button>
          </div>
        ))}
      </div>

      {/* MODAL DE CONFIRMAÇÃO */}
      {showConfirmModal && (
        <div className="custom-modal-overlay" onClick={() => setShowConfirmModal(false)}>
          <div className="custom-modal-content shadow" onClick={(e) => e.stopPropagation()}>
            <h5 className="modal-title text-success mb-3">Confirmar Resgate</h5>

            <p className="text-dark">
              Você está prestes a resgatar:
              <br />
              <strong>{produtoSelecionado?.nome}</strong>
            </p>

            <p className="text-warning fw-bold">
              🔶 Este resgate vai consumir: {produtoSelecionado?.valorEmPontos} pontos
            </p>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button className="btn btn-secondary" onClick={() => setShowConfirmModal(false)}>
                Cancelar
              </button>

              <button className="btn btn-success" onClick={confirmarResgate}>
                Confirmar Resgate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ALERT */}
      <ModalAlert
        show={alertData.show}
        onClose={fecharAlert}
        message={alertData.message}
        type={alertData.type}
      />

      {/* CSS */}
      <style>
        {`
          .custom-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
          }
          .custom-modal-content {
            background: #fff;
            padding: 25px;
            border-radius: 10px;
            width: 380px;
          }

          .pontos-header {
            background: #ffe15a;
            padding: 30px 30px;
            border-radius: 20px;
          }

          .pontos-valor {
            font-size: 3rem;
            color: #28a745;
            font-weight: 800;
            margin-top: -5px;
          }

          .nivel-badge {
            display: inline-block;
            margin-top: 5px;
            padding: 6px 14px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 0.95rem;
          }

          /* Cores de cada nível */
          .nivel-bronze {
            background-color: #c47a3d;
            color: white;
          }

          .nivel-prata {
            background-color: #c0c0c0;
            color: #333;
          }

          .nivel-ouro {
            background-color: #f7d348;
            color: #7a5f00;
          }

        `}
      </style>
    </div>
  );
}
