import React, { useState, useEffect } from "react";
import {api}  from "../../services/api";
import { Card, Button, Form } from "react-bootstrap";

const AdminAvisos = () => {
  const [avisos, setAvisos] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [tipoAviso, setTipoAviso] = useState(""); 
  const [dataExpiracao, setDataExpiracao] = useState("");
  const [editandoId, setEditandoId] = useState(null);

  // Carrega avisos publicados
  const carregarAvisos = async () => {
    try {
      const resposta = await api.get("/avisos");
      setAvisos(resposta.data);
    } catch (error) {
      console.error("Erro ao carregar avisos:", error);
    }
  };

  useEffect(() => {
    carregarAvisos();
  }, []);

  // Cria ou edita aviso
  const handleSalvar = async (e) => {
    e.preventDefault();

    if (!titulo.trim() || !conteudo.trim() || !tipoAviso)
      return alert("Preencha todos os campos obrigatórios!");

    const novoAviso = {
      titulo,
      conteudo,
      tipo: tipoAviso,
      dataPublicacao: new Date().toISOString(),
      dataExpiracao: dataExpiracao ? new Date(dataExpiracao).toISOString() : null,
    };

    try {
      if (editandoId) {
        await api.put(`/avisos/${editandoId}`, novoAviso);
        alert("Aviso atualizado!");
      } else {
        await api.post("/avisos", novoAviso);
        alert("Aviso publicado!");
      }
      setTitulo("");
      setConteudo("");
      setTipoAviso("");
      setDataExpiracao("");
      setEditandoId(null);
      carregarAvisos();
    } catch (error) {
      console.error("Erro ao salvar aviso:", error);
      alert("Erro ao salvar aviso.");
    }
  };

  // Editar aviso existente
  const handleEditar = (aviso) => {
    setTitulo(aviso.titulo);
    setConteudo(aviso.conteudo);
    setTipoAviso(aviso.tipo || "");
    setDataExpiracao(aviso.dataExpiracao ? aviso.dataExpiracao.slice(0, 16) : "");
    setEditandoId(aviso.id);
  };

  // Excluir aviso
  const handleExcluir = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este aviso?")) return;
    try {
      await api.delete(`/avisos/${id}`);
      carregarAvisos();
    } catch (error) {
      console.error("Erro ao excluir aviso:", error);
    }
  };

  const estiloCard = (tipo) => {
    if (tipo === "importante") {
      return {
        border: "2px solid #FFA500",
        backgroundColor: "#FFF5E6",
      };
    }
    return {
      border: "2px solid #0d6efd",
      backgroundColor: "#E8F0FF",
    };
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4 text-center">Gerenciar Avisos e Notícias</h2>

      <Card className="mb-4 p-3 shadow-sm">
        <Form onSubmit={handleSalvar}>
          <Form.Group className="mb-3">
            <Form.Label>Título do Aviso</Form.Label>
            <Form.Control
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Digite o título"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Conteúdo</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={conteudo}
              onChange={(e) => setConteudo(e.target.value)}
              placeholder="Digite o conteúdo do aviso"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Tipo de Aviso</Form.Label>
            <Form.Select
              value={tipoAviso}
              onChange={(e) => setTipoAviso(e.target.value)}
            >
              <option value="">Selecione o tipo de aviso</option>
              <option value="cotidiano">Cotidiano</option>
              <option value="importante">Importante</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Data e Hora de Expiração</Form.Label>
            <Form.Control
              type="datetime-local"
              value={dataExpiracao}
              onChange={(e) => setDataExpiracao(e.target.value)}
            />
            <Form.Text className="text-muted">
              Após essa data, o aviso deixará de aparecer automaticamente.
            </Form.Text>
          </Form.Group>

          <Button type="submit" variant="primary" className="mt-2">
            {editandoId ? "Atualizar Aviso" : "Publicar Aviso"}
          </Button>
        </Form>
      </Card>

      <h4 className="mb-3">Avisos Publicados</h4>
      {avisos.length === 0 && <p>Nenhum aviso publicado.</p>}

      <div className="d-flex flex-column gap-3">
        {avisos.map((aviso) => (
          <Card
            key={aviso.id}
            className="p-3 shadow-sm"
            style={estiloCard(aviso.tipo)}
          >
            <h5>
              {aviso.titulo}{" "}
              <small className="text-muted">
                ({aviso.tipo === "importante" ? "Importante" : "Cotidiano"})
              </small>
            </h5>
            <p>{aviso.conteudo}</p>
            <small className="text-muted">
              Publicado em:{" "}
              {new Date(aviso.dataPublicacao).toLocaleString("pt-BR")}
            </small>
            {aviso.dataExpiracao && (
              <div>
                <small className="text-danger">
                  Expira em:{" "}
                  {new Date(aviso.dataExpiracao).toLocaleString("pt-BR")}
                </small>
              </div>
            )}
            <div className="mt-2 d-flex gap-2">
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => handleEditar(aviso)}
              >
                Editar
              </Button>
              <Button
                size="sm"
                variant="outline-danger"
                onClick={() => handleExcluir(aviso.id)}
              >
                Excluir
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminAvisos;
