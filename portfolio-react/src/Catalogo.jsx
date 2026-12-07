import { useEffect, useState } from 'react';
import API from './api.js';

// Catalogo: busca e exibe a lista de tecnologias da API (com cópia de reserva).
function Catalogo() {
  const [tecnologias, setTecnologias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [usandoReserva, setUsandoReserva] = useState(false);

  async function buscarTecnologias() {
    try {
      const resposta = await fetch(API + '/api/tecnologias');
      if (!resposta.ok) {
        throw new Error('A API respondeu ' + resposta.status);
      }
      const dados = await resposta.json();
      setTecnologias(dados);
    } catch {
      try {
        const resReserva = await fetch(import.meta.env.BASE_URL + 'tecnologias.json');
        if (!resReserva.ok) {
          throw new Error('Falha ao abrir cópia de reserva');
        }
        const dadosReserva = await resReserva.json();
        setTecnologias(dadosReserva);
        setUsandoReserva(true);
      } catch {
        setErro('Não foi possível carregar o catálogo nem a cópia de reserva.');
      }
    }
    setCarregando(false);
  }

  useEffect(() => {
    buscarTecnologias();
  }, []);

  return (
    <section className="catalogo">
      <h2>Catálogo de tecnologias</h2>
      {carregando && <p>Carregando catálogo...</p>}
      {erro && <p className="erro">{erro}</p>}
      {usandoReserva && (
        <p className="aviso-reserva">
          Servidor principal indisponível — exibindo cópia de reserva do catálogo.
        </p>
      )}
      {!carregando && !erro && tecnologias.length === 0 && (
        <p>Nenhuma tecnologia cadastrada no catálogo.</p>
      )}
      <ul>
        {tecnologias.map((t) => (
          <li key={t.id}>
            {t.nome} - {t.categoria}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Catalogo;