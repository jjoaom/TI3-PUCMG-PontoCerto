import React, { useEffect, useState } from 'react';
import ProductGrid from '../../components/ProductGrid';

export default function Produtos() {
    const urlProdutos = "http://localhost:8080/api/produtos";
    const [listaProdutos , setListaProdutos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(urlProdutos)
            .then((res) => res.json())
            .then((data) => {
                const produtosAtivos = data.filter(produto => produto.status === true);
                setListaProdutos(produtosAtivos);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Erro ao buscar produtos:", err);
                alert("ERRO AO BUSCAR PRODUTOS");
                setLoading(false);
            });
    }, []);

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <p>Carregando produtos... ⏳</p>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8">
            <ProductGrid listaProdutos={listaProdutos} />
        </div>
    );
}
