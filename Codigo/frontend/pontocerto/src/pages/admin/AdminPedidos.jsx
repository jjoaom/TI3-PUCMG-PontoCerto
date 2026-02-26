import { useEffect, useState } from "react";
import {api}  from "../../services/api";
import { useNavigate } from "react-router-dom";
import { ModalAlert } from "../../components/ModalAlert";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import PopUpItens from "../admin/PopUpItens"

const statusPedido = [
    "AGUARDANDO_PAGAMENTO",
    "EM_PREPARACAO",
    "DISPONIVEL",
    "FINALIZADO",
    "CANCELADO",
];

export default function AdminPedidos() {
    const navigate = useNavigate();
    const [pedidos, setPedidos] = useState([]);
    const [buscaId, setBuscaId] = useState("");
    const [modalAlert, setModalAlert] = useState({
        show: false,
        message: "",
        type: "success",
    });
    const [editandoId, setEditandoId] = useState(null);
    const [novoStatus, setNovoStatus] = useState(statusPedido[0]);
    const [showPopup, setShowPopup] = useState(false);

    const fechaPopUp = () => {
        setShowPopup(false);
    }
    const showModal = (message, type = "success") => {
        setModalAlert({ show: true, message, type });
    };
    const closeModal = () =>
        setModalAlert({ show: false, message: "", type: "success" });

    const carregar = async () => {
        try {
            const pedidosAPI = await api.get("/pedidos");
            setPedidos(pedidosAPI.data);
        } catch (error) {
            console.error("Erro ao carregar pedidos:", error);
        }
    };

    const buscarPorId = async (e) => {
        e.preventDefault();
        if (!buscaId) {
            carregar();
            return;
        }
        try {
            const pedido = await api.get(`/pedidos/${buscaId}`);
            setPedidos(pedido ? [pedido] : []);
        } catch (error) {
            setPedidos([]);
            showModal("Pedido não encontrado", "danger");
        }
    };

    const handleEditarStatus = (pedido) => {
        setEditandoId(pedido.id);
        setNovoStatus(pedido.status);
    };

    const handleSalvarStatus = async (id) => {
        try {
            await api.put(`/pedidos/${id}/status?status=${novoStatus}`);
            setEditandoId(null);
            carregar();
        } catch (error) {
            showModal("Erro ao atualizar status", "danger");
        }
    };

    const handleDeletar = async (id) => {
        if (window.confirm("Deseja realmente excluir o Pedido?")) {
            try {
                await api.delete(`/pedidos/${id}`);
                carregar();
            } catch (error) {
                showModal("Erro ao deletar Pedido", "danger");
            }
        }
    };


    const showPopupTrue = () => {
        setShowPopup(true);
    }

    useEffect(() => {
        carregar();
    }, [navigate]);

    return (
        <div className="container">
            
            <p className="text-center azul h2">Gestão de Pedidos</p>
            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <form className="row g-3 align-items-end" onSubmit={buscarPorId}>
                        <div className="col-md-3">
                            <label className="form-label" htmlFor="pedido-busca-id">Buscar por ID</label>
                            <input
                                type="number"
                                className="form-control"
                                placeholder="ID do Pedido"
                                value={buscaId}
                                onChange={(e) => setBuscaId(e.target.value)}
                                id="pedido-busca-id"
                            />
                        </div>
                        <div className="col-md-2 d-grid">
                            <button type="submit" className="btn btn-primary">
                                Buscar
                            </button>
                        </div>
                        <div className="col-md-2 d-grid">
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => {
                                    setBuscaId("");
                                    carregar();
                                }}
                            >
                                Limpar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <div className="card shadow-sm">
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-striped table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Usuário</th>
                                    <th>Data Pedido</th>
                                    <th>Status</th>
                                    <th>Valor Total</th>
                                    <th>Itens</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody className="table-group-divider azul">
                                {pedidos.map((p) => (
                                    <tr key={p.id}>
                                        <td>{p.id}</td>
                                        <td>{p.nomeUsuario || "-"}</td>
                                        <td>
                                            {p.dataPedido
                                                ? new Date(p.dataPedido).toLocaleString()
                                                : "-"}
                                        </td>
                                        <td>
                                            {editandoId === p.id ? (
                                                <select
                                                    value={novoStatus}
                                                    onChange={(e) => setNovoStatus(e.target.value)}
                                                    className="form-select form-select-sm"
                                                >
                                                    {statusPedido.map((st) => (
                                                        <option key={st} value={st}>
                                                            {st}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className="badge bg-primary d-flex align-items-center gap-1">
                                                    {["FINALIZADO", "DISPONIVEL"].includes(p.status) ? (
                                                        <FaCheckCircle color="green" />
                                                    ) : p.status === "CANCELADO" ? (
                                                        <FaTimesCircle color="red" />
                                                    ) : null}
                                                    {p.status}
                                                </span>
                                            )}
                                        </td>
                                        <td>R$ {Number(p.valorTotal).toFixed(2)}</td>
                                        <td>
                                            <button type="button" className="btn btn-sm btn-outline-primary" onClick={()=>{showPopupTrue(true)}}>
                                                Ver itens 
                                            </button>
                                            <PopUpItens 
                                            show={showPopup}
                                            pedido={p}
                                            onClose={()=>{fechaPopUp()}}
                                            >
                                            
                                            </PopUpItens>
                                
                                            {/* {p.itens && p.itens.length > 0 ? (
                                                <ul className="mb-0 ps-3">
                                                    {p.itens.map((item) => (
                                                        <li key={item.id}>
                                                            {item.nomeProduto || "Produto"} x{" "}
                                                            {item.quantidade}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                "-"
                                            )} */}
                                        </td>
                                        <td>
                                            <div className="d-flex gap-2">
                                                {editandoId === p.id ? (
                                                    <button
                                                        className="btn btn-sm btn-success"
                                                        onClick={() => handleSalvarStatus(p.id)}
                                                    >
                                                        Salvar
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() => handleEditarStatus(p)}
                                                    >
                                                        Editar Status
                                                    </button>
                                                )}
                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => handleDeletar(p.id)}
                                                >
                                                    Excluir
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {pedidos.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="text-center text-muted">
                                            Nenhum pedido encontrado.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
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
