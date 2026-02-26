import { useState, useEffect } from "react";
import ItemPedido from "./ItemPedido";
import PopUpRedirect from "./PopUpRedirect";
import { api } from "../../services/api";
import { useLocation } from "react-router-dom";

export default function ConfirmaPedido() {
  const [loading, setLoading] = useState(true);
  const [produtosSalvosLS, setProdutosSalvosLS] = useState([]);
  const [produtosSelecionados, setProdutosSelecionados] = useState([]);
  const [formaPagamento, setFormaPagamento] = useState("");
  const [metodoEntrega, setMetodoEntrega] = useState("");
  const [usuario, setUsuario] = useState(null);
  const [enderecos, setEnderecos] = useState([]);
  const [enderecoSelecionado, setEnderecoSelecionado] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [pedidoCriado, setPedidoCriado] = useState();
  const [regraNegocio, setRegraNegocio] = useState(null);
  const [regraAplicada, setRegraAplicada] = useState(null);

  const location = useLocation();
  const receita = location.state?.receita;
  const URLPedidos = "http://localhost:8080/api/pedidos";
  const URLregraPontuacao = "http://localhost:8080/api/regras-pontuacao";

  const valorCompraPopUp = produtosSelecionados.reduce(
    (sum, item) => sum + item.produto.preco * item.quantidade,
    0
  );

  // ===== BUSCAR REGRA DE NEGÓCIO =====
  const getRegraNegocio = async (urlRegraPontuacao) => {
    try {
      const response = await api.get(urlRegraPontuacao);
      console.log("Regras de negócio recebidas:", response.data);
      setRegraNegocio(response.data);
      return response.data;
    } catch (error) {
      console.error("[ERRO] ao buscar regra de negócio:", error);
      setRegraNegocio(null);
      return null;
    }
  };

  // ===== CARREGAR USUÁRIO =====
  const carregarUsuario = async () => {
    setLoading(true);
    try {
      const response = await api.get("/auth/me");
      const data = response.data;
      setUsuario(data);
      const ends = data?.user?.enderecos ?? data?.enderecos ?? [];
      setEnderecos(ends);
      if (ends.length > 0) setEnderecoSelecionado(ends[0]);
    } catch (error) {
      console.error("Erro ao carregar usuário:", error);
    } finally {
      setLoading(false);
    }
  };

  // ===== useEffect PRINCIPAL =====
  useEffect(() => {
    carregarUsuario();
    getRegraNegocio(URLregraPontuacao);

    if (receita) {
      const produtosReceita = receita.ingredientes.map((ing) => ({
        produto: ing.produto,
        quantidade: ing.quantidade,
        selecionado: true,
      }));
      setProdutosSalvosLS(produtosReceita);
    } else {
      const produtos = localStorage.getItem("produtosSalvosLs");
      if (produtos) setProdutosSalvosLS(JSON.parse(produtos));
    }
  }, [receita]);

  // Atualiza lista de produtos selecionados
  useEffect(() => {
    setProdutosSelecionados(
      produtosSalvosLS.filter((item) => item.selecionado)
    );
  }, [produtosSalvosLS]);

  // Atualiza endereço se mudar o tipo de entrega
  useEffect(() => {
    if (metodoEntrega === "ENTREGA_DOMICILIO" && enderecos.length > 0) {
      setEnderecoSelecionado(enderecos[0]);
    } else {
      setEnderecoSelecionado(null);
    }
  }, [metodoEntrega, enderecos]);

  // ===== FORMATA PEDIDO =====
  const formataPedido = (metodoEntrega, formaPagamento, itens, userId) => {
    let entrega;
    switch (metodoEntrega) {
      case "RETIRADA_LOJA":
        entrega = "RETIRADA_LOJA";
        break;
      case "ENTREGA_DOMICILIO":
        entrega = "ENTREGA_DOMICILIO";
        break;
      default:
        alert("Selecione a forma de entrega");
        return null;
    }

    let pagamento;
    switch (formaPagamento) {
      case "Dinheiro":
        pagamento = "DINHEIRO";
        break;
      case "Credito":
        pagamento = "CARTAO_CREDITO";
        break;
      case "Debito":
        pagamento = "CARTAO_DEBITO";
        break;
      case "PIX":
        pagamento = "PIX";
        break;
      default:
        alert("Selecione a forma de pagamento");
        return null;
    }

    const produtos = itens.map((p) => ({
      produtoId: p.produto.id,
      quantidade: p.quantidade || 1,
    }));

    return {
      userId,
      formaPagamento: pagamento,
      metodoEntrega: entrega,
      itens: produtos,
      endereco:
        metodoEntrega === "ENTREGA_DOMICILIO" && enderecoSelecionado
          ? enderecoSelecionado
          : undefined,
    };
  };

  // ===== SALVAR PEDIDO =====
  const salvaPedido = async (pedido) => {
    try {
      const response = await fetch(URLPedidos, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pedido),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erro ao criar pedido");
      }

      const pedidoCriado = await response.json();
      setPedidoCriado(pedidoCriado);
      return pedidoCriado;
    } catch (error) {
      console.error("Erro ao criar pedido:", error.message);
      alert(`Erro ao criar pedido: ${error.message}`);
      return null;
    }
  };

  // ===== CONFIRMAR PEDIDO =====
  const handleConfirmarPedido = async () => {
    try {
      const userId = usuario.id;
      const pedido = formataPedido(
        metodoEntrega,
        formaPagamento,
        produtosSelecionados,
        userId
      );

      if (!pedido) return;

      const regraResponse = regraNegocio;
      //
      const regra = Array.isArray(regraResponse)
        ? regraResponse[0]
        : regraResponse;

      if (!regra) {
        alert("Não foi possível aplicar a regra de pontuação.");
        return;
      }

      setRegraAplicada(regra);

      const valorTotalPedido = produtosSelecionados.reduce(
        (sum, item) => sum + item.produto.preco * item.quantidade,
        0
      );

      const novoPedido = await salvaPedido(pedido);
      if (!novoPedido) return;

      // ===== APLICA REGRA DE NEGÓCIO APENAS SE ESTIVER ATIVA =====
      if (regra.ativo) {
        //console.log("Regra de pontuação está ativa.");

        // Verifica valor mínimo
        if (valorTotalPedido >= regra.valorMinimoCompra) {
          //console.log("Pedido elegível para pontuação.");

          const token = document.cookie
            .split("; ")
            .find((row) => row.startsWith("jwt="))
            ?.split("=")[1];

          const response = await fetch(
            "http://localhost:8080/api/users/me/pontos",
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                Authorization: token ? `Bearer ${token}` : undefined,
              },
              credentials: "include",
              body: JSON.stringify(regra.pontosPorValor),
            }
          );

          if (!response.ok)
            throw new Error("Erro ao adicionar pontos ao usuário");

          //console.log(`${regra.pontosPorValor} pontos adicionados ao usuário!`);
        } else {
          console.log("Pedido NÃO atingiu o valor mínimo para pontuar. Nenhum ponto aplicado.");
        }
      } else {
        //console.log("Regra está INATIVA. Não será aplicada ao pedido.");
        //console.log("ativa:",regra.ativo)
      }

      // Só mostra o popup depois de tudo concluído
      setPedidoCriado(novoPedido);
      setShowPopup(true);
    } catch (error) {
      console.error("Erro ao confirmar pedido:", error);
      alert("Erro ao confirmar pedido.");
    }
  };

  // Exibe tela de carregamento enquanto busca dados
  if (loading || !regraNegocio) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <PopUpRedirect
        show={showPopup}
        onClose={() => setShowPopup(false)}
        onVerPedidos={() => (window.location.href = "/perfil/pedidos")}
        onHome={() => (window.location.href = "/produtos")}
        idPedidoCriado={pedidoCriado?.id}
        pontosGanhos={regraAplicada?.pontosPorValor || 0} // ✅ agora puxa da regra usada
        valorMinimoCompra={regraAplicada?.valorMinimoCompra || 0} // ✅ idem
        valorCompra={valorCompraPopUp}
        regraAtiva={regraAplicada?.ativo || false }
      />

      <div className="row">
        {/* Coluna principal */}
        <div className="col-lg-8 mb-4">
          <div className="card p-3 shadow-sm mb-4">
            <h2 className="text-primary mb-3">Forma de Pagamento</h2>
            <select
              className="form-select mb-3"
              value={formaPagamento}
              onChange={(e) => setFormaPagamento(e.target.value)}
            >
              <option value="">Selecione</option>
              <option value="Dinheiro">Dinheiro</option>
              <option value="Credito">Crédito</option>
              <option value="Debito">Débito</option>
              <option value="PIX">Pix</option>
            </select>

            <h2 className="text-primary mb-3">Opções de Entrega</h2>
            <select
              className="form-select mb-3"
              value={metodoEntrega}
              onChange={(e) => setMetodoEntrega(e.target.value)}
            >
              <option value="">Selecione</option>
              <option value="RETIRADA_LOJA">Retirar na Loja</option>
              <option value="ENTREGA_DOMICILIO">Entrega Domicílio</option>
            </select>

            {metodoEntrega === "ENTREGA_DOMICILIO" && (
              <div className="mb-3">
                <h5 className="mb-2">Selecione o endereço de entrega:</h5>
                {enderecos.length === 0 ? (
                  <div className="alert alert-warning">
                    Nenhum endereço cadastrado.
                  </div>
                ) : (
                  <div className="list-group">
                    {enderecos.map((end) => (
                      <label
                        key={end.id ?? `${end.rua}-${end.numero}`}
                        className="list-group-item"
                      >
                        <input
                          type="radio"
                          name="endereco"
                          checked={enderecoSelecionado?.id === end.id}
                          onChange={() => setEnderecoSelecionado(end)}
                        />{" "}
                        {end.rua}, {end.numero} - {end.cidade}/{end.estado},
                        CEP: {end.cep}
                        {end.complemento && ` (${end.complemento})`}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            <h2 className="text-primary mb-3">Revisão do Pedido</h2>
            {produtosSelecionados.length === 0 && (
              <p className="text-muted">Nenhum item selecionado.</p>
            )}
            {produtosSelecionados.map((item) => (
              <ItemPedido key={item.produto.id} item={item} />
            ))}
          </div>
        </div>

        {/* Resumo do pedido */}
        <div className="col-lg-4 mb-4">
          <div className="card p-3 bg-light shadow-sm">
            <h5 className="card-title text-primary">Resumo da Compra</h5>
            <p>
              <strong>Forma de pagamento:</strong>{" "}
              {formaPagamento || "Não selecionado"}
            </p>
            <p>
              <strong>Entrega:</strong> {metodoEntrega || "Não selecionado"}
            </p>
            <p>
              <strong>Endereço:</strong>{" "}
              {metodoEntrega === "ENTREGA_DOMICILIO"
                ? enderecoSelecionado
                  ? `${enderecoSelecionado.rua}, ${
                      enderecoSelecionado.numero
                    } - ${enderecoSelecionado.cidade}/${
                      enderecoSelecionado.estado
                    }, CEP: ${enderecoSelecionado.cep}${
                      enderecoSelecionado.complemento
                        ? ` (${enderecoSelecionado.complemento})`
                        : ""
                    }`
                  : "Não informado"
                : "Retirada na loja"}
            </p>
            <p>
              <strong>Total:</strong> R${" "}
              {valorCompraPopUp.toFixed(2).replace(".", ",")}
            </p>
            <button
              className="btn btn-primary w-100 mt-2"
              onClick={handleConfirmarPedido}
              disabled={
                produtosSelecionados.length === 0 ||
                !formaPagamento ||
                !metodoEntrega ||
                (metodoEntrega === "ENTREGA_DOMICILIO" && !enderecoSelecionado)
              }
            >
              Confirmar Pedido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
