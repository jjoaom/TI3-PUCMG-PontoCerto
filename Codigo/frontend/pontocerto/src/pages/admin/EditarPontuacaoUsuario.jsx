import React, { useState } from 'react';
import { api } from '../../services/api';

function EditarPontuacaoUsuario() {
  const [tipoBusca, setTipoBusca] = useState('cpf');
  const [entrada, setEntrada] = useState('');
  const [usuario, setUsuario] = useState(null);
  const [novaPontuacao, setNovaPontuacao] = useState('');
  const [mensagem, setMensagem] = useState('');

  const buscarUsuario = async () => {
    setMensagem('');
    setUsuario(null);
    try {
      const response = await api.get(`/usuarios?${tipoBusca}=${entrada}`);
      if (response.data) {
        setUsuario(response.data);
        setNovaPontuacao(response.data.pontuacao);
        setMensagem('Usuário encontrado!');
      } else {
        setMensagem('Usuário não encontrado.');
      }
    } catch (error) {
      setMensagem('Erro na busca ou usuário não encontrado.');
    }
  };

  const atualizarPontuacao = async () => {
    if (!usuario) return;
    setMensagem('');
    try {
      await api.put(`/usuarios/${usuario.id}/pontuacao`, { pontuacao: Number(novaPontuacao) });
      setUsuario({ ...usuario, pontuacao: Number(novaPontuacao) });
      setMensagem('Pontuação atualizada com sucesso!');
    } catch (error) {
      setMensagem('Erro ao atualizar pontuação.');
    }
  };

  return (
    <div className="container">
      <h2>Editar Pontuação de Usuário</h2>
      <label htmlFor="editponto-tipo-busca">
        Buscar por:
        <select id="editponto-tipo-busca" value={tipoBusca} onChange={e => setTipoBusca(e.target.value)}>
          <option value="cpf">CPF</option>
          <option value="nome">Nome</option>
        </select>
      </label>
      <input
        type="text"
        placeholder={`Digite o ${tipoBusca} do usuário`}
        value={entrada}
        onChange={e => setEntrada(e.target.value)}
        id="editponto-entrada"
      />
      <button onClick={buscarUsuario}>Buscar</button>

      {usuario && (
        <div style={{ marginTop: 20 }}>
          <h3>Dados do Usuário</h3>
          <p><strong>Nome:</strong> {usuario.nome}</p>
          <p><strong>CPF:</strong> {usuario.cpf}</p>
          <p><strong>Pontuação atual:</strong> {usuario.pontuacao}</p>
          <label htmlFor="editponto-nova-pontuacao">
            Nova pontuação:
            <input
              type="number"
              min="0"
              value={novaPontuacao}
              onChange={e => setNovaPontuacao(e.target.value)}
              id="editponto-nova-pontuacao"
            />
          </label>
          <button onClick={atualizarPontuacao}>Atualizar pontuação</button>
        </div>
      )}

      {mensagem && <p>{mensagem}</p>}
    </div>
  );
}

export default EditarPontuacaoUsuario;
