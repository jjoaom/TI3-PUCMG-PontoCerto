import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function useCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const carregar = async () => {
      setLoading(true);
      try {
        const res = await api.get("/produtos/categorias");
        if (!active) return;

        const lista = Array.isArray(res.data) ? res.data : [];

        const ordenadas = [...lista].sort((a, b) =>
          a.localeCompare(b, "pt-BR", { sensitivity: "base" })
        );

        setCategorias(ordenadas);
      } catch (err) {
        if (active) setError(err);
      } finally {
        if (active) setLoading(false);
      }
    };

    carregar();
    return () => { active = false; };
  }, []);

  return { categorias, loading, error };
}
