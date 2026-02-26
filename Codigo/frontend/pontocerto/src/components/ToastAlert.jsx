import { useEffect } from "react";

/**
 * ToastAlert.jsx
 * 
 * Componente responsável por exibir mensagens de alerta temporárias (toasts) no topo da tela de GESTÃO DE PROMOÇÃO.
 * 
 * Props:
 *  - show (boolean): controla se o toast está visível ou não.
 *  - message (string): a mensagem que será exibida.
 *  - type (string): o tipo de alerta (ex: "success", "danger", "warning") que define a cor de fundo.
 *  - onClose (function): função chamada ao clicar no botão de fechar.
 * 
 * Este toast é posicionado de forma fixa no topo da tela e pode ser reutilizado em qualquer página do app.
 * 
 * OBS: O alerta desaparece automaticamente após 3 segundos.
 */

export function ToastAlert({ show, message, type, onClose }) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000); // 3 segundos
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div
      className={`toast align-items-center text-bg-${type} show`}
      role="alert"
      style={{
        position: "fixed",
        top: "10px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        minWidth: "300px",
      }}
    >
      <div className="d-flex">
        <div className="toast-body">{message}</div>
        <button
          type="button"
          className="btn-close btn-close-white me-2 m-auto"
          onClick={onClose}
        ></button>
      </div>
    </div>
  );
}
