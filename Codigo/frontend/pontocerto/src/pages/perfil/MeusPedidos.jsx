import { useEffect, useState } from "react";
import {api}  from "../../services/api";
import { ModalAlert } from "../../components/ModalAlert";

export default function MeusPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [itensPedido, setItensPedido] = useState([]);
  const [selectedPedidoId, setSelectedPedidoId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalAlert, setModalAlert] = useState({ show: false, message: "", type: "success" });

  const showModal = (message, type = "success") => setModalAlert({ show: true, message, type });
  const closeModal = () => setModalAlert({ show: false, message: "", type: "success" });

  const carregarPedidos = async () => {
    setLoading(true);
    try {
      const resp = await api.get("/auth/me/id");
      const idUser = resp.data;
      const pedidosResp = await api.get(`/pedidos/usuario/${idUser}`);
      setPedidos(pedidosResp.data);
    } catch (error) {
      showModal(error.message || "Erro ao carregar pedidos", "danger");
    } finally {
      setLoading(false);
    }
  };

  const carregarItens = async (pedidoId) => {
    try {
      const resp = await api.get(`/itens/pedidos/${pedidoId}`);
      setItensPedido(resp.data);
      setSelectedPedidoId(pedidoId);
    } catch (error) {
      showModal(error.message || "Erro ao carregar itens do pedido", "danger");
    }
  };

  useEffect(() => {
    carregarPedidos();
  }, []);

  if (loading) return <p>Carregando pedidos...</p>;
  if (pedidos.length === 0) return <p>Você ainda não possui pedidos.</p>;
  return (
    <div className="container">
      <h2 className="text-center azul mb-3 mt-3">Meus Pedidos</h2>

      {pedidos.map((pedido) => {
        const isOpen = selectedPedidoId === pedido.id;
        const total = Number(pedido.valorTotal || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
        const data = pedido.dataPedido
          ? new Date(pedido.dataPedido).toLocaleString("pt-BR")
          : "-";
        const itens = pedido.itens || [];
        return (
          <div key={pedido.id} className="card mb-3 shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div>
          <span className="fw-bold">Pedido #{pedido.id}</span>
          <span className="ms-3 badge bg-secondary">{pedido.status}</span>
              </div>
              <div className="text-muted small">{data}</div>
            </div>

            <div className="card-body">
              <div className="row g-2">
          <div className="col-6 col-md-3">
            <div className="small text-muted">Pagamento</div>
            <div className="badge bg-light text-dark">{pedido.formaPagamento}</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small text-muted">Entrega</div>
            <div className="badge bg-light text-dark">{pedido.metodoEntrega}</div>
          </div>
          <div className="col-12 col-md-3 text-md-end">
            <div className="small text-muted">Forma pagamento</div>
            <div className="badge bg-light text-dark">{pedido.formaPagamento}</div>
          </div>
          <div className="col-12 col-md-3 text-md-end">
            <div className="small text-muted">Total</div>
            <div className="fw-bold">{total}</div>
          </div>
              </div>

              <button
          className={`btn btn-sm mt-3 ${isOpen ? "btn-outline-primary" : "btn-primary"}`}
          onClick={() => carregarItens(pedido.id)}
              >
          {isOpen ? "Atualizar itens" : `Ver itens (${pedido.itens?.length || 0})`}
              </button>

              {isOpen && (
          <div className="mt-3">
            <h6 className="mb-2">Itens do pedido</h6>
            {itensPedido.length === 0 ? (
              <div className="alert alert-info p-2 m-0">Nenhum item neste pedido.</div>
            ) : (
              <table className="table table-sm table-bordered align-middle">
                <thead className="table-light">
            <tr>
              <th>Produto</th>
              <th>Qtd</th>
              <th>Preço Unitário</th>
              <th>Subtotal</th>
            </tr>
                </thead>
                <tbody>
            {itensPedido.map((item) => {
              const precoUnit = Number(item.precoUnitario || item.preco || 0);
              const subtotal = precoUnit * (item.quantidade || 1);
              return (
                <tr key={item.id}>
                  <td>{item.nomeProduto || item.produto?.nome || "Produto"}</td>
                  <td>{item.quantidade}</td>
                  <td>{precoUnit.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                  <td>{subtotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                </tr>
              );
            })}
                </tbody>
              </table>
            )}
          </div>
              )}
            </div>
          </div>
        );
      })}

      <ModalAlert show={modalAlert.show} message={modalAlert.message} type={modalAlert.type} onClose={closeModal} />
    </div>
  );
}
