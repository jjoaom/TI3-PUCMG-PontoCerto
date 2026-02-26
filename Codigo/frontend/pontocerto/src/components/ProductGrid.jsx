import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import useCategorias from "../services/useCategorias";

export default function ProductGrid(props) {
  const [products, setProducts] = useState([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState("TODOS");
  const [produtoPesquisado, setProdutoPesquisado] = useState("");
  const allProducts = props.listaProdutos || [];

  // Filtrar por categoria
  useEffect(() => {
    if (categoriaFiltro === "TODOS") {
      setProducts(allProducts);
    } else {
      setProducts(allProducts.filter((p) => p.categoria === categoriaFiltro));
    }
  }, [categoriaFiltro, allProducts]);

  // Filtrar por pesquisa (mantive tua lógica de startsWith + includes)
  useEffect(() => {
    if (produtoPesquisado) {
      const q = produtoPesquisado.toLowerCase();
      const filtradosPelaPesquisa = allProducts.filter(
        (p) =>
          p.nome.toLowerCase().includes(q) &&
          p.nome.toLowerCase().indexOf(q) === 0
      );
      setProducts(filtradosPelaPesquisa);
    } else {
      setProducts(allProducts);
    }
  }, [produtoPesquisado, allProducts]);

  const { categorias } = useCategorias();

  // Segurança: garante que "TODOS" não duplique caso backend já mande "TODOS"
  const categoriasUnicas = Array.from(new Set(categorias || []));
  const categoriasComTodos = ["TODOS", ...categoriasUnicas.filter(c => c !== "TODOS")];

  return (
    <div className="container mt-5 p-4 bg-light rounded">
      {/* Pesquisa */}
      <div className="mb-4 d-flex">
        <input
          type="text"
          placeholder="Pesquisar produtos..."
          className="form-control me-2 border-primary"
          onChange={(e) => setProdutoPesquisado(e.target.value)}
        />
      </div>

      {/* Filtro de categoria */}
      <div className="mb-4 d-flex flex-wrap gap-2">
        {categoriasComTodos.map((cat) => (
          <button
            key={cat}
            className={`btn ${
              categoriaFiltro === cat
                ? "btn-warning text-dark shadow-sm"
                : "btn-outline-warning text-dark shadow-sm"
            }`}
            onClick={() => setCategoriaFiltro(cat)}
            style={{ borderRadius: "8px", minWidth: "100px" }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid de produtos */}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
