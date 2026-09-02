const API_URL = '/api/personagens';

const state = {
  personagens: [],
  personagemSelecionado: null,
  jornadaAtiva: false,
  etapa: 'menu',
  playerHp: 100,
  enemyHp: 50,
  bossHp: 100,
  testesSucesso: 0,
  testesFalhos: 0,
  testesRealizados: 0,
  bossAtivo: false,
  testeIndex: 0,
  testes: [],
  historico: [],
  battleFinished: false,
  bossResultado: 'NÃO ENCONTRADO'
};

const elements = {
  personagensGrid: document.getElementById('personagensGrid'),
  searchInput: document.getElementById('searchInput'),
  searchButton: document.getElementById('searchButton'),
  personagemForm: document.getElementById('personagemForm'),
  personagemList: document.getElementById('personagemList'),
  jornadaPanel: document.getElementById('jornadaPanel'),
  journeyTitle: document.getElementById('journeyTitle'),
  journeySteps: document.getElementById('journeySteps'),
  personagemEscolhido: document.getElementById('personagemEscolhido'),
  personagemNivel: document.getElementById('personagemNivel'),
  personagemDescricao: document.getElementById('personagemDescricao'),
  playerHp: document.getElementById('playerHp'),
  enemyHp: document.getElementById('enemyHp'),
  actionArea: document.getElementById('actionArea'),
  battleLog: document.getElementById('battleLog'),
  restartJourneyButton: document.getElementById('restartJourneyButton'),
  resetFormButton: document.getElementById('resetFormButton'),
  cancelEditButton: document.getElementById('cancelEditButton')
};

const testesPorCaminho = {
  'Impulso Sombrio': [
    { nome: 'Resistir ao impulso violento', cd: 12 },
    { nome: 'Controlar a própria magia', cd: 10 },
    { nome: 'Resistir à influência sombria', cd: 14 }
  ],
  Shar: [
    { nome: 'Manter sua devoção', cd: 12 },
    { nome: 'Superar uma provação', cd: 11 },
    { nome: 'Tomar uma decisão difícil', cd: 14 }
  ],
  'Salvador dos Tieflings': [
    { nome: 'Proteger os inocentes', cd: 10 },
    { nome: 'Resistir à corrupção', cd: 12 },
    { nome: 'Enfrentar uma ameaça sobrenatural', cd: 14 }
  ]
};

function getPathClass(caminho) {
  const pathMap = {
    'Impulso Sombrio': 'impulso',
    Shar: 'shadowheart',
    'Salvador dos Tieflings': 'wyll'
  };

  return pathMap[caminho] || 'impulso';
}

function logMessage(message, type = 'info') {
  const item = document.createElement('div');
  item.className = 'rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2';
  item.innerHTML = `<span class="font-semibold text-slate-200">${type === 'success' ? '✅' : type === 'danger' ? '⚠️' : 'ℹ️'}</span> <span>${message}</span>`;
  elements.battleLog.prepend(item);
}

function buildJourneySteps() {
  const steps = ['CAMINHO', 'COMBATE', 'TESTE 1', 'TESTE 2', 'TESTE 3', 'BOSS / FINAL', 'RESULTADO'];
  const activeIndexMap = {
    preview: 0,
    combate: 1,
    teste: 2,
    boss: 5,
    resultado: 6
  };

  elements.journeySteps.innerHTML = steps.map((step, index) => {
    const active = index === activeIndexMap[state.etapa] ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-200';
    return `<span class="rounded-full px-3 py-1 ${active}">${step}</span>`;
  }).join('');
}

function resetGameState() {
  state.personagemSelecionado = null;
  state.jornadaAtiva = false;
  state.etapa = 'menu';
  state.playerHp = 100;
  state.enemyHp = 50;
  state.bossHp = 100;
  state.testesSucesso = 0;
  state.testesFalhos = 0;
  state.testesRealizados = 0;
  state.bossAtivo = false;
  state.testeIndex = 0;
  state.testes = [];
  state.historico = [];
  state.battleFinished = false;
  state.bossResultado = 'NÃO ENCONTRADO';
  elements.jornadaPanel.classList.add('hidden');
  elements.battleLog.innerHTML = '';
}

async function fetchPersonagens(search = '') {
  const url = search ? `${API_URL}?search=${encodeURIComponent(search)}` : API_URL;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Não foi possível carregar personagens.');
  }
  const data = await response.json();
  state.personagens = data;
  renderCards();
  renderList();
}

function renderCards() {
  elements.personagensGrid.innerHTML = state.personagens.map((personagem) => `
    <article class="path-card ${getPathClass(personagem.caminho)} card-shadow rounded-3xl p-5" data-id="${personagem.id}">
      <div class="accent-line"></div>
      <div class="mb-3">
        <p class="text-xs uppercase tracking-[0.4em] text-slate-400">Caminho</p>
        <h3 class="mt-2 text-3xl font-black uppercase text-white">${personagem.nome}</h3>
      </div>
      <div class="mb-4 flex flex-wrap gap-2 text-sm text-slate-200">
        <span class="rounded-full bg-slate-800/80 px-2.5 py-1">${personagem.raca}</span>
        <span class="rounded-full bg-slate-800/80 px-2.5 py-1">${personagem.classe}</span>
      </div>
      <p class="mb-5 min-h-[72px] text-sm leading-6 text-slate-300">${personagem.descricao}</p>
      <button data-action="choose" data-id="${personagem.id}" class="w-full rounded-xl bg-white/5 px-4 py-3 font-bold uppercase tracking-wide text-white ring-1 ring-white/15 transition hover:bg-white/10">ESCOLHER CAMINHO</button>
    </article>
  `).join('');

  elements.personagensGrid.querySelectorAll('[data-action="choose"]').forEach((button) => {
    button.addEventListener('click', async () => {
      const id = Number(button.dataset.id);
      const personagem = state.personagens.find((item) => item.id === id);
      if (!personagem) return;
      const response = await fetch(`${API_URL}/${id}`);
      const dados = await response.json();
      await mostrarDetalhesPersonagem(dados);
    });
  });
}

function renderList() {
  elements.personagemList.innerHTML = state.personagens.map((personagem) => `
    <div class="rounded-xl border border-slate-700 bg-slate-950/60 p-3">
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="font-semibold text-slate-200">${personagem.nome}</p>
          <p class="text-xs text-slate-400">${personagem.caminho}</p>
        </div>
        <div class="flex gap-2">
          <button data-list-action="edit" data-id="${personagem.id}" class="rounded-md bg-slate-700 px-2 py-1 text-xs text-slate-100 hover:bg-slate-600">Editar</button>
          <button data-list-action="delete" data-id="${personagem.id}" class="rounded-md bg-red-700 px-2 py-1 text-xs text-white hover:bg-red-600">Excluir</button>
        </div>
      </div>
    </div>
  `).join('');

  elements.personagemList.querySelectorAll('[data-list-action="edit"]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.id);
      const personagem = state.personagens.find((item) => item.id === id);
      if (!personagem) return;
      fillForm(personagem);
    });
  });

  elements.personagemList.querySelectorAll('[data-list-action="delete"]').forEach((button) => {
    button.addEventListener('click', async () => {
      const id = Number(button.dataset.id);
      await deletePersonagem(id);
    });
  });
}

function fillForm(personagem) {
  document.getElementById('personagemId').value = personagem.id;
  document.getElementById('nome').value = personagem.nome;
  document.getElementById('classe').value = personagem.classe;
  document.getElementById('raca').value = personagem.raca;
  document.getElementById('caminho').value = personagem.caminho;
  document.getElementById('descricao').value = personagem.descricao;
  document.getElementById('nivel').value = personagem.nivel;
  elements.cancelEditButton.classList.remove('hidden');
}

function resetForm() {
  elements.personagemForm.reset();
  document.getElementById('personagemId').value = '';
  elements.cancelEditButton.classList.add('hidden');
}

async function createOrUpdatePersonagem(event) {
  event.preventDefault();

  const id = document.getElementById('personagemId').value;
  const payload = {
    nome: document.getElementById('nome').value,
    classe: document.getElementById('classe').value,
    raca: document.getElementById('raca').value,
    caminho: document.getElementById('caminho').value,
    descricao: document.getElementById('descricao').value,
    nivel: Number(document.getElementById('nivel').value)
  };

  try {
    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? 'PUT' : 'POST';
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.detalhes ? result.detalhes.join(' ') : result.erro || 'Erro ao salvar personagem.');
    }

    resetForm();
    await fetchPersonagens();
  } catch (error) {
    alert(error.message);
  }
}

async function deletePersonagem(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.detalhes ? result.detalhes.join(' ') : result.erro || 'Erro ao excluir personagem.');
    }
    await fetchPersonagens();
  } catch (error) {
    alert(error.message);
  }
}

async function mostrarDetalhesPersonagem(personagem) {
  state.personagemSelecionado = personagem;
  state.jornadaAtiva = false;
  state.etapa = 'preview';
  elements.jornadaPanel.classList.remove('hidden');
  elements.journeyTitle.textContent = personagem.nome;
  elements.personagemEscolhido.textContent = `${personagem.nome} • ${personagem.classe}`;
  elements.personagemNivel.textContent = `Nível ${personagem.nivel}`;
  elements.personagemDescricao.textContent = `${personagem.descricao} | Raça: ${personagem.raca} | Caminho: ${personagem.caminho}`;
  elements.playerHp.textContent = '100/100';
  elements.enemyHp.textContent = '50/50';
  elements.battleLog.innerHTML = '';
  buildJourneySteps();
  renderActionArea();
}

async function iniciarJornada(personagem) {
  const personagemAtual = personagem || state.personagemSelecionado;
  const dados = await fetch(`${API_URL}/${personagemAtual.id}`);
  const personagemDetalhado = await dados.json();

  state.personagemSelecionado = personagemDetalhado;
  state.jornadaAtiva = true;
  state.etapa = 'combate';
  state.playerHp = 100;
  state.enemyHp = 50;
  state.bossHp = 100;
  state.testesSucesso = 0;
  state.testesFalhos = 0;
  state.testesRealizados = 0;
  state.testeIndex = 0;
  state.bossAtivo = false;
  state.testes = testesPorCaminho[personagemDetalhado.caminho] || testesPorCaminho['Impulso Sombrio'];
  state.historico = [];
  state.bossResultado = 'NÃO ENCONTRADO';
  elements.jornadaPanel.classList.remove('hidden');
  elements.journeyTitle.textContent = personagemDetalhado.nome;
  elements.personagemEscolhido.textContent = `${personagemDetalhado.nome} • ${personagemDetalhado.classe}`;
  elements.personagemNivel.textContent = `Nível ${personagemDetalhado.nivel}`;
  elements.personagemDescricao.textContent = `${personagemDetalhado.descricao} | Raça: ${personagemDetalhado.raca} | Caminho: ${personagemDetalhado.caminho}`;
  elements.playerHp.textContent = `${state.playerHp}/100`;
  elements.enemyHp.textContent = `${state.enemyHp}/50`;
  elements.battleLog.innerHTML = '';
  buildJourneySteps();
  logMessage(`INÍCIO DA JORNADA: ${personagemDetalhado.nome} está pronto para a escolha.`, 'info');
  renderActionArea();
}

function renderActionArea() {
  const { etapa, bossAtivo, playerHp, enemyHp, bossHp, testeIndex, testes, testesRealizados } = state;

  if (etapa === 'preview') {
    elements.actionArea.innerHTML = `
      <div class="rounded-xl border border-violet-500/40 bg-violet-950/30 p-4">
        <p class="mb-2 text-sm uppercase tracking-[0.3em] text-violet-300">Início da jornada</p>
        <h4 class="text-2xl font-black uppercase text-white">${state.personagemSelecionado ? state.personagemSelecionado.nome : 'Personagem'}</h4>
        <p class="mt-2 text-sm text-slate-300">${state.personagemSelecionado ? state.personagemSelecionado.descricao : ''}</p>
        <button id="startJourneyBtn" class="mt-4 w-full rounded-lg bg-violet-600 px-4 py-3 font-bold uppercase tracking-wide text-white hover:bg-violet-500">INICIAR JORNADA</button>
      </div>
    `;

    const startBtn = document.getElementById('startJourneyBtn');
    startBtn.addEventListener('click', () => iniciarJornada(state.personagemSelecionado));
    return;
  }

  if (etapa === 'combate' && !bossAtivo) {
    elements.actionArea.innerHTML = `
      <div class="rounded-xl border border-green-500/40 bg-green-950/40 p-4">
        <p class="mb-2 text-sm uppercase tracking-[0.3em] text-green-300">Combate normal</p>
        <button id="attackBtn" class="w-full rounded-lg bg-emerald-600 px-4 py-3 font-bold uppercase tracking-wide text-white hover:bg-emerald-500">ATACAR</button>
      </div>
    `;

    const attackBtn = document.getElementById('attackBtn');
    attackBtn.addEventListener('click', executarAtaqueNormal);
    return;
  }

  if (etapa === 'teste' && testeIndex < testes.length) {
    const teste = testes[testeIndex];
    const resultado = state.testesRealizados > testeIndex ? 'Realizado' : 'Disponível';
    elements.actionArea.innerHTML = `
      <div class="rounded-xl border border-slate-700 bg-slate-900 p-4">
        <p class="mb-2 text-xs uppercase tracking-[0.35em] text-slate-400">Teste ${testeIndex + 1}</p>
        <h4 class="text-xl font-bold text-white">${teste.nome}</h4>
        <p class="mt-2 text-sm text-slate-300">Desafio da jornada: superar a dificuldade exigida por este momento.</p>
        <div class="mt-4 flex items-center justify-between rounded-lg bg-slate-800 p-3">
          <span class="text-slate-300">CD</span>
          <span class="text-xl font-bold text-yellow-300">${teste.cd}</span>
        </div>
        <button id="rollD20Btn" class="mt-4 w-full rounded-lg bg-amber-500 px-4 py-3 font-bold uppercase tracking-wide text-slate-950 hover:bg-amber-400">ROLAR D20</button>
        <p class="mt-3 text-sm text-slate-400">${resultado}</p>
      </div>
    `;

    const rollButton = document.getElementById('rollD20Btn');
    rollButton.addEventListener('click', rolarTeste);
    return;
  }

  if (etapa === 'boss') {
    elements.actionArea.innerHTML = `
      <div class="rounded-xl border border-red-500/40 bg-red-950/30 p-4">
        <p class="mb-2 text-sm uppercase tracking-[0.3em] text-red-300">Boss em combate</p>
        <div class="grid grid-cols-2 gap-4 text-sm text-slate-200">
          <div>
            <p class="text-slate-400">Jogador HP</p>
            <p class="text-xl font-bold text-emerald-300">${playerHp}/100</p>
          </div>
          <div>
            <p class="text-slate-400">Boss HP</p>
            <p class="text-xl font-bold text-red-300">${bossHp}/100</p>
          </div>
        </div>
        <button id="bossAttackBtn" class="mt-4 w-full rounded-lg bg-red-600 px-4 py-3 font-bold uppercase tracking-wide text-white hover:bg-red-500">ATACAR</button>
      </div>
    `;

    const bossButton = document.getElementById('bossAttackBtn');
    bossButton.addEventListener('click', executarAtaqueBoss);
    return;
  }

  if (etapa === 'resultado') {
    elements.actionArea.innerHTML = `
      <div class="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4">
        <h4 class="text-2xl font-black uppercase text-white">JORNADA CONCLUÍDA</h4>
        <button id="playAgainBtn" class="mt-4 w-full rounded-lg bg-emerald-600 px-4 py-3 font-bold uppercase tracking-wide text-white hover:bg-emerald-500">JOGAR NOVAMENTE</button>
      </div>
    `;

    const playAgainBtn = document.getElementById('playAgainBtn');
    playAgainBtn.addEventListener('click', () => {
      resetGameState();
      fetchPersonagens();
    });
    return;
  }

  elements.actionArea.innerHTML = '';
}

function executarAtaqueNormal() {
  if (state.playerHp <= 0 || state.enemyHp <= 0) return;

  const danoJogador = Math.floor(Math.random() * 11) + 10;
  state.enemyHp = Math.max(0, state.enemyHp - danoJogador);
  logMessage(`Você causou ${danoJogador} de dano.`, 'success');

  if (state.enemyHp <= 0) {
    state.etapa = 'teste';
    state.playerHp = Math.max(0, state.playerHp);
    logMessage('COMBATE VENCIDO. O primeiro teste foi liberado.', 'success');
    elements.enemyHp.textContent = '0/50';
    renderActionArea();
    return;
  }

  const danoInimigo = Math.floor(Math.random() * 11) + 5;
  state.playerHp = Math.max(0, state.playerHp - danoInimigo);
  logMessage(`O inimigo causou ${danoInimigo} de dano.`, 'danger');
  elements.playerHp.textContent = `${state.playerHp}/100`;
  elements.enemyHp.textContent = `${state.enemyHp}/50`;

  if (state.playerHp <= 0) {
    state.etapa = 'resultado';
    logMessage('JORNADA ENCERRADA', 'danger');
    logMessage('VOLTAR AO INÍCIO', 'danger');
    elements.playerHp.textContent = '0/100';
    renderActionArea();
    return;
  }

  elements.playerHp.textContent = `${state.playerHp}/100`;
  elements.enemyHp.textContent = `${state.enemyHp}/50`;
}

function rolarTeste() {
  if (state.testeIndex >= state.testes.length || state.etapa !== 'teste') return;

  const teste = state.testes[state.testeIndex];
  const roll = Math.floor(Math.random() * 20) + 1;
  const sucesso = roll >= teste.cd;

  if (sucesso) {
    state.testesSucesso += 1;
    logMessage(`D20: ${roll} | CD: ${teste.cd} | SUCESSO`, 'success');
  } else {
    state.testesFalhos += 1;
    logMessage(`D20: ${roll} | CD: ${teste.cd} | FALHA`, 'danger');
  }

  state.testesRealizados += 1;
  state.testeIndex += 1;

  if (state.testeIndex < state.testes.length) {
    state.etapa = 'teste';
    renderActionArea();
    return;
  }

  finalizarEtapaTestes();
}

function finalizarEtapaTestes() {
  if (state.testesSucesso >= 2) {
    logMessage('Suas decisões alteraram o destino da jornada.', 'success');
    mostrarResultadoFinal();
    return;
  }

  logMessage('Algo terrível despertou...', 'danger');
  state.etapa = 'boss';
  state.bossAtivo = true;
  state.playerHp = 100;
  elements.playerHp.textContent = '100/100';
  elements.enemyHp.textContent = '100/100';
  logMessage('O boss apareceu.', 'danger');
  renderActionArea();
}

function executarAtaqueBoss() {
  if (state.playerHp <= 0 || state.bossHp <= 0) return;

  const danoJogador = Math.floor(Math.random() * 11) + 10;
  const danoBoss = Math.floor(Math.random() * 11) + 10;

  state.bossHp = Math.max(0, state.bossHp - danoJogador);
  logMessage(`Você causou ${danoJogador} de dano ao boss.`, 'success');

  if (state.bossHp <= 0) {
    state.etapa = 'resultado';
    state.bossAtivo = false;
    state.bossResultado = 'DERROTADO';
    logMessage('BOSS DERROTADO', 'success');
    logMessage('Você sobreviveu à jornada.', 'success');
    mostrarResultadoFinal();
    return;
  }

  state.playerHp = Math.max(0, state.playerHp - danoBoss);
  logMessage(`O boss causou ${danoBoss} de dano.`, 'danger');

  elements.playerHp.textContent = `${state.playerHp}/100`;
  elements.enemyHp.textContent = `${state.bossHp}/100`;

  if (state.playerHp <= 0) {
    state.etapa = 'resultado';
    state.bossAtivo = false;
    state.bossResultado = 'JORNADA PERDIDA';
    logMessage('JORNADA PERDIDA', 'danger');
    mostrarResultadoFinal();
    return;
  }
}

function mostrarResultadoFinal() {
  const bossResultado = state.testesSucesso >= 2 ? 'NÃO ENCONTRADO' : state.bossResultado || 'DERROTADO';
  const resultadoMensagem = state.testesSucesso >= 2
    ? 'Você conseguiu evitar o confronto final.'
    : state.playerHp > 0
      ? 'Você enfrentou e derrotou o boss.'
      : 'O boss venceu a jornada e a luta terminou em derrota.';

  state.etapa = 'resultado';

  const resultadoCard = document.createElement('div');
  resultadoCard.className = 'mt-4 rounded-2xl border border-amber-500/40 bg-amber-950/40 p-5';
  resultadoCard.innerHTML = `
    <p class="text-xs uppercase tracking-[0.35em] text-amber-200">Resultado da jornada</p>
    <h4 class="mt-3 text-2xl font-black uppercase text-white">JORNADA CONCLUÍDA</h4>
    <div class="mt-4 space-y-2 text-sm text-slate-200">
      <p><span class="font-semibold text-white">Caminho:</span> ${state.personagemSelecionado.nome}</p>
      <p><span class="font-semibold text-white">Combate normal:</span> VITÓRIA</p>
      <p><span class="font-semibold text-white">Testes:</span> ${state.testesSucesso}/${state.testes.length} sucessos</p>
      <p><span class="font-semibold text-white">Boss:</span> ${bossResultado}</p>
      <p><span class="font-semibold text-white">Resultado:</span> ${resultadoMensagem}</p>
    </div>
  `;

  elements.actionArea.innerHTML = '';
  elements.actionArea.appendChild(resultadoCard);
  const button = document.createElement('button');
  button.id = 'playAgainBtn';
  button.className = 'mt-4 w-full rounded-lg bg-emerald-600 px-4 py-3 font-bold uppercase tracking-wide text-white hover:bg-emerald-500';
  button.textContent = 'JOGAR NOVAMENTE';
  button.addEventListener('click', () => {
    resetGameState();
    fetchPersonagens();
  });
  elements.actionArea.appendChild(button);
}

async function init() {
  buildJourneySteps();
  try {
    await fetchPersonagens();
  } catch (error) {
    elements.personagensGrid.innerHTML = `<div class="col-span-full rounded-2xl border border-red-500/40 bg-red-950/30 p-6 text-red-200">${error.message}</div>`;
  }

  elements.searchButton.addEventListener('click', async () => {
    const search = elements.searchInput.value.trim();
    await fetchPersonagens(search);
  });

  elements.searchInput.addEventListener('keydown', async (event) => {
    if (event.key === 'Enter') {
      const search = elements.searchInput.value.trim();
      await fetchPersonagens(search);
    }
  });

  elements.personagemForm.addEventListener('submit', createOrUpdatePersonagem);
  elements.resetFormButton.addEventListener('click', resetForm);
  elements.cancelEditButton.addEventListener('click', resetForm);
  elements.restartJourneyButton.addEventListener('click', () => {
    resetGameState();
    fetchPersonagens();
  });
}

init();
