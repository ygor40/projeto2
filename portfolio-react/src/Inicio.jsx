import { useEffect, useState } from 'react';
import API from './api.js';
import CardProjeto from './CardProjeto.jsx';
import Catalogo from './Catalogo.jsx';
import Contato from './Contato.jsx';

// Inicio: a tela pública do Portfólio. Mora no endereço "/".
function Inicio() {
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [usandoReserva, setUsandoReserva] = useState(false);

  async function buscarProjetos() {
    try {
      const resposta = await fetch(API + '/api/projetos');
      if (!resposta.ok) {
        throw new Error('A API respondeu ' + resposta.status);
      }
      const dados = await resposta.json();
      setProjetos(dados);
    } catch {
      try {
        const resReserva = await fetch(import.meta.env.BASE_URL + 'projetos.json');
        if (!resReserva.ok) {
          throw new Error('Falha ao abrir cópia de reserva');
        }
        const dadosReserva = await resReserva.json();
        setProjetos(dadosReserva);
        setUsandoReserva(true);
      } catch {
        setErro('Não foi possível carregar os projetos nem a cópia de reserva.');
      }
    }
    setCarregando(false);
  }

  useEffect(() => {
    buscarProjetos();
  }, []);

  return (
    <>
      <h2>Projetos</h2>
      {carregando && <p>Carregando projetos...</p>}
      {erro && <p className="erro">{erro}</p>}
      {usandoReserva && (
        <p className="aviso-reserva">
          Servidor principal indisponível no momento — exibindo cópia de reserva dos projetos.
        </p>
      )}
      {!carregando && !erro && projetos.length === 0 && (
        <p>Nenhum projeto cadastrado no momento.</p>
      )}
      <div className="cards">
        {projetos.map((p) => (
          <CardProjeto
            key={p.id}
            nome={p.nome}
            descricao={p.descricao}
            tecnologias={p.tecnologias}
            link_github={p.link_github}
            ano={p.ano}
          />
        ))}
      </div>
      <Catalogo />
      <Contato />
    </>
  );
}

export default Inicio;