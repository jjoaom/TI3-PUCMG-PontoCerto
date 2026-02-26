import React from "react";
import { Modal, Button, Table } from "react-bootstrap";

export default function PopUpItens({ show, pedido, onClose }) {
  if (!pedido) return null;

  const handleImprimir = () => {
    window.print();
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      //backdrop="static" // impede fechar clicando fora
      
      style={{ backgroundColor: "rgba(255, 255, 255, 0)" }} // fundo leve
    >
      <Modal.Header style={{ backgroundColor: "#007bff", color: "#fff" }} closeButton>
        <Modal.Title>Cliente:{pedido.nomeUsuario}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <h2>ID do pedido:#{pedido.id}</h2>
        {pedido.itens && pedido.itens.length > 0 ? (
          <Table striped bordered hover size="sm" className="text-center align-middle">
            <thead className="table-warning">
              <tr>
                <th>Nome do Produto</th>
                <th>Quantidade</th>
              </tr>
            </thead>
            <tbody>
              {pedido.itens.map((item, index) => (
                <tr key={index}>
                  <td>{item.nomeProduto}</td>
                  <td>{item.quantidade}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="text-center text-muted mb-0">Nenhum item neste pedido.</p>
        )}
      </Modal.Body>

      <Modal.Footer style={{ backgroundColor: "#007bff" }}>
        <Button variant="light" onClick={onClose}>
          Sair
        </Button>
        <Button
          style={{ backgroundColor: "#ffc107", color: "#000", border: "none" }}
          onClick={handleImprimir}
        >
          Imprimir
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
