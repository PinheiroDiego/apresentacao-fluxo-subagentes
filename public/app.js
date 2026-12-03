// app.js
// Front em JS puro: carrega salas e reservas da API e envia o formulário.
// Sem framework de propósito — qualquer pessoa da plateia consegue ler.

const elSalas = document.getElementById('salas');
const elSelectSala = document.querySelector('select[name="salaId"]');
const elReservas = document.getElementById('reservas');
const elForm = document.getElementById('form-reserva');
const elMensagem = document.getElementById('mensagem');
const elBotaoReservar = elForm.querySelector('button[type="submit"]');

let salas = [];

// Escapa texto antes de ir para innerHTML.
// Título e responsável são digitados pelo usuário: sem isso, alguém poderia injetar HTML/JS na página.
function escapar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Busca JSON e transforma resposta de erro da API em exceção com a mensagem dela.
async function api(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  const corpo = await resposta.json();
  if (!resposta.ok) throw new Error(corpo.erro || 'Erro inesperado.');
  return corpo;
}

function renderizarSalas() {
  elSalas.innerHTML = salas
    .map(
      (s) => `
      <article class="sala">
        <h3>${escapar(s.nome)}</h3>
        <p>${s.capacidade} pessoas</p>
        <p class="recursos">${escapar(s.recursos.join(' · ') || 'Sem recursos')}</p>
      </article>`
    )
    .join('');

  elSelectSala.innerHTML = salas
    .map((s) => `<option value="${s.id}">${escapar(s.nome)}</option>`)
    .join('');
}

function renderizarReservas(reservas) {
  if (reservas.length === 0) {
    elReservas.innerHTML = '<tr><td colspan="5" class="vazio">Nenhuma reserva ainda.</td></tr>';
    return;
  }
  const nomeDaSala = (id) => (salas.find((s) => s.id === id) || {}).nome || `#${id}`;
  elReservas.innerHTML = reservas
    .map(
      (r) => `
      <tr>
        <td>${escapar(nomeDaSala(r.salaId))}</td>
        <td>${escapar(r.titulo)}</td>
        <td>${escapar(r.responsavel)}</td>
        <td>${r.inicio.slice(0, 10).split('-').reverse().join('/')}</td>
        <td>${r.inicio.slice(11)}–${r.fim.slice(11)}</td>
      </tr>`
    )
    .join('');
}

async function carregar() {
  salas = await api('/api/salas');
  renderizarSalas();
  renderizarReservas(await api('/api/reservas'));
}

elForm.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const f = new FormData(elForm);
  const corpo = {
    salaId: Number(f.get('salaId')),
    titulo: f.get('titulo'),
    responsavel: f.get('responsavel'),
    inicio: `${f.get('data')}T${f.get('horaInicio')}`,
    fim: `${f.get('data')}T${f.get('horaFim')}`
  };

  elBotaoReservar.disabled = true; // evita reserva duplicada por clique duplo
  try {
    await api('/api/reservas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo)
    });
    elMensagem.textContent = 'Reserva criada!';
    elMensagem.className = 'ok';
    elForm.reset();
    renderizarReservas(await api('/api/reservas'));
    carregarAgenda(); // definida em agenda.js: mostra o horário recém-reservado
  } catch (erro) {
    elMensagem.textContent = erro.message;
    elMensagem.className = 'erro';
  } finally {
    elBotaoReservar.disabled = false;
  }
});

carregar();
