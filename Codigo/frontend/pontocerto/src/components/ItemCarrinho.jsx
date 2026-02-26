import { useState } from "react";

export default function ItemCarrinho({ item, onUpdate, onSelectChange }) {
  const [quantidadeItem, setQuantidadeItem] = useState(item.quantidade || 1);

  const atualizarPreco = () => (quantidadeItem * item.produto.preco).toFixed(2);

  const handleQuantidadeChange = (e) => {
    const novaQtd = parseInt(e.target.value);
    setQuantidadeItem(novaQtd);

    const itensLS = JSON.parse(localStorage.getItem("produtosSalvosLs")) || [];
    const novosItens = itensLS.map((i) =>
      i.produto.id === item.produto.id ? { ...i, quantidade: novaQtd } : i
    );
    localStorage.setItem("produtosSalvosLs", JSON.stringify(novosItens));
    if (onUpdate) onUpdate(novosItens);
  };

  const handleRemover = () => {
    const itensLS = JSON.parse(localStorage.getItem("produtosSalvosLs")) || [];
    const novosItens = itensLS.filter((i) => i.produto.id !== item.produto.id);
    localStorage.setItem("produtosSalvosLs", JSON.stringify(novosItens));
    if (onUpdate) onUpdate(novosItens);
  };

  const handleCheckboxChange = (e) => {
    if (onSelectChange) onSelectChange(item.produto.id, e.target.checked);
  };

  if (!item) return <p>Carregando Produto...</p>;

  return (
    <div className="card p-3 d-flex flex-row align-items-center shadow-sm">
      <input
        type="checkbox"
        className="form-check-input me-3"
        checked={item.selecionado || false}
        onChange={handleCheckboxChange}
      />
      <img
        src={item.produto.urlImagem || "https://via.placeholder.com/80"}
        alt={item.produto.nome || "Produto sem nome"}
        className="img-thumbnail me-3"
        style={{ width: "80px", height: "80px", objectFit: "cover" }}
      />
      <div className="flex-grow-1">
        <h6 className="mb-1 text-primary">{item.produto.nome}</h6>
        <small className="text-muted">{item.produto.descricao || "Sem descrição"}</small>
      </div>
      <div className="d-flex align-items-center me-3">
        <label htmlFor={`quantidade-${item.produto.id}`} className="me-2">
          Qtd:
        </label>
        <input
          type="number"
          id={`quantidade-${item.produto.id}`}
          value={quantidadeItem}
          min={1}
          className="form-control form-control-sm"
          style={{ width: "70px" }}
          onChange={handleQuantidadeChange}
        />
        <p className="ms-3 fw-bold text-success">R$ {atualizarPreco()}</p>
      </div>
      <button
        className="btn btn-outline-danger btn-sm shadow-sm"
        onClick={handleRemover}
        style={{ borderRadius: "6px" }}
      >
        Remover
      </button>
    </div>
  );
}
