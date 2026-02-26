import React from "react";
import { Modal, Button } from "react-bootstrap";
import { CheckCircleFill, XCircleFill } from "react-bootstrap-icons";

export default function PopUpRedirect({
  show,
  onVerPedidos,
  onHome,
  idPedidoCriado,
  pontosGanhos,
  valorMinimoCompra,
  valorCompra,
  regraAtiva
}) {
  const verificaPontos = () => {
    const ganhouPontos = valorCompra >= valorMinimoCompra;
    if(regraAtiva){
      if (ganhouPontos) {
      //  console.log("pontos",pontosGanhos)
      //  console.log("valor min",valorMinimoCompra)
      //  console.log("valor compra",valorCompra)
      return (
        <div className="text-success text-center my-3">
          <CheckCircleFill size={50} className="mb-3" />
          <h5>🎉 Parabéns!</h5>
          <p>
            Você ganhou <strong>{pontosGanhos}</strong> pontos com esta compra!
          </p>
          <p>
            Confira sua pontuação na aba <strong>“Pontuação”</strong> do seu
            perfil. 🏅
          </p>
        </div>
      );
    } else {
      const diferenca = (valorMinimoCompra - valorCompra).toFixed(2);
      return (
        <div className="text-danger text-center my-3">
          
          <p>⚠️ Compra abaixo do valor mínimo</p>
          <p>
            Faltaram apenas <strong>R$ {diferenca}</strong> para você começar a
            pontuar.
          </p>
          <p>Tente novamente na próxima compra! 😉</p>
        </div>
      );
    }
    }
    
  };

  return (
    <Modal
      show={show}
      backdrop="static" // não fecha ao clicar fora
      keyboard={false} // não fecha ao apertar ESC
      centered
    >
      <Modal.Header className="bg-primary text-white">
        <Modal.Title>
          Pedido Confirmado — <strong>ID: #{idPedidoCriado}</strong>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="text-center">
        <h5 className="mb-3">O seu pedido foi realizado com sucesso! 🛒</h5>
        {verificaPontos()}

        <div className="d-flex justify-content-center mt-4">
          <Button variant="success" className="mx-2" onClick={onVerPedidos}>
            Ver Pedidos
          </Button>
          <Button variant="outline-primary" className="mx-2" onClick={onHome}>
            Voltar à Home
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
}
