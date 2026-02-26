import React from "react";
import { createPortal } from "react-dom";

export function ModalAlert({ show, message, type, onClose }) {
  if (!show) return null;

  const alertContent = (
    <div
      className={`alert alert-${type} shadow fade show`}
      role="alert"
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 999999,
        minWidth: "320px",
        maxWidth: "400px",
        borderRadius: "10px",
        animation: "fadeIn 0.3s ease-in-out",
      }}
    >
      <div className="d-flex justify-content-between align-items-center">
        <span>{message}</span>
        <button
          type="button"
          className="btn-close ms-2"
          onClick={onClose}
          style={{ filter: "invert(0.6)" }}
        ></button>
      </div>

      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </div>
  );

  return createPortal(alertContent, document.body);
}
