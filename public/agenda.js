// agenda.js
// Agenda do dia de cada sala: mostra só os horários ocupados para a pessoa escolher um livre.
// Carregado depois do app.js: usa `escapar()` e `api()` definidos lá.

const elAgendaSala = document.getElementById('agenda-sala');
const elAgendaData = document.getElementById('agenda-data');
const elAgendaLista = document.getElementById('agenda-lista');
const elAgendaMensagem = document.getElementById('agenda-mensagem');

// Número de chamadas em andamento: só a resposta mais recente pode desenhar na tela.
let ultimaConsultaDaAgenda = 0;

// Data de hoje em AAAA-MM-DD no fuso local (toISOString usaria UTC e erraria perto da meia-noite).
function dataDeHoje() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

function formatarData(data) {
  return data.split('-').reverse().join('/');
}

// Desenha a lista a partir das reservas recebidas; não faz fetch.
function renderizarAgenda(reservas, data) {
  elAgendaMensagem.className = '';
  if (reservas.length === 0) {
    elAgendaMensagem.textContent = `Nenhuma reserva nesta sala em ${formatarData(data)}. Está livre o dia todo.`;
    elAgendaLista.innerHTML = '';
    return;
  }
  elAgendaMensagem.textContent = 'Horários que não aparecem aqui estão livres.';
  elAgendaLista.innerHTML = reservas
    .map(
      (r) => `
      <li class="horario-ocupado">
        <strong>${escapar(r.inicio.slice(11))}–${escapar(r.fim.slice(11))}</strong>
        · ${escapar(r.titulo)} · ${escapar(r.responsavel)}
      </li>`
    )
    .join('');
}

// Busca a agenda da sala e da data escolhidas e desenha o resultado ou o erro.
async function carregarAgenda() {
  const salaId = elAgendaSala.value;
  const data = elAgendaData.value;
  if (!salaId || !data) return;

  const consulta = ++ultimaConsultaDaAgenda;
  elAgendaMensagem.className = '';
  elAgendaMensagem.textContent = 'Carregando agenda…';
  try {
    const reservas = await api(`/api/salas/${encodeURIComponent(salaId)}/agenda?data=${encodeURIComponent(data)}`);
    if (consulta === ultimaConsultaDaAgenda) renderizarAgenda(reservas, data);
  } catch (erro) {
    if (consulta !== ultimaConsultaDaAgenda) return;
    elAgendaLista.innerHTML = '';
    elAgendaMensagem.textContent = 'Não foi possível carregar a agenda. Tente de novo.';
    elAgendaMensagem.className = 'erro';
  }
}

// Preenche o seletor de salas e mostra a agenda de hoje.
async function iniciarAgenda() {
  try {
    const salasDaAgenda = await api('/api/salas');
    elAgendaSala.innerHTML = salasDaAgenda
      .map((s) => `<option value="${s.id}">${escapar(s.nome)}</option>`)
      .join('');
    elAgendaData.value = dataDeHoje();
    carregarAgenda();
  } catch (erro) {
    elAgendaMensagem.textContent = 'Não foi possível carregar a agenda. Tente de novo.';
    elAgendaMensagem.className = 'erro';
  }
}

elAgendaSala.addEventListener('change', carregarAgenda);
elAgendaData.addEventListener('change', carregarAgenda);

// Escolher sala ou data no formulário de reserva leva a agenda para o mesmo dia e sala (critério B3).
function acompanharFormulario(campo, campoDaAgenda) {
  campo.addEventListener('change', () => {
    if (!campo.value) return;
    campoDaAgenda.value = campo.value;
    carregarAgenda();
  });
}
acompanharFormulario(document.querySelector('#form-reserva select[name="salaId"]'), elAgendaSala);
acompanharFormulario(document.querySelector('#form-reserva input[name="data"]'), elAgendaData);

iniciarAgenda();
