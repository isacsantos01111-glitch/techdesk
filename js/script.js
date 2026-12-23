/* ==========================================================================
   TechDesk — Central de Chamados de TI
   Lógica da demonstração: dados locais, filtros, gráficos, SLA, modais e drawer.
   ========================================================================== */
(function () {
  'use strict';

  const DADOS = window.TECHDESK_DADOS;
  if (!DADOS) return;

  const STORAGE_KEY = 'techdesk.demo.v1';
  const HORA = 60 * 60 * 1000;
  const MINUTO = 60 * 1000;
  const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const CORES_CATEGORIA = ['#2563eb', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#e11d48', '#64748b'];
  const AVATARES = [
    ['#e8eefb', '#33568a'],
    ['#e3f8f1', '#0f766e'],
    ['#fff4df', '#a16207'],
    ['#f1eafe', '#6d28d9'],
    ['#ffe9ee', '#be123c'],
    ['#e0f2fe', '#0369a1']
  ];

  const state = {
    tickets: [],
    filters: { status: 'todos', priority: 'todas', query: '' },
    selectedRef: null,
    lastFocus: null,
    toastTimer: null,
    selectsReady: false
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const dom = {
    sidebar: $('#sidebar'),
    backdrop: $('#sidebarBackdrop'),
    menuToggle: $('#menuToggle'),
    sidebarClose: $('#sidebarClose'),
    navLinks: $$('.nav-link[data-nav]'),
    crumbNow: $('#crumbNow'),
    navTicketCount: $('#navTicketCount'),
    sidebarSlaText: $('#sidebarSlaText'),
    sidebarSlaFill: $('#sidebarSlaFill'),
    sidebarSlaSub: $('#sidebarSlaSub'),
    q: $('#q'),
    searchWrap: $('.search-box'),
    clearSearch: $('#clearSearch'),
    hoje: $('#hoje'),
    btnBell: $('#btnBell'),
    btnNew: $('#btnNew'),
    btnNewSidebar: $('#btnNewSidebar'),
    btnReset: $('#btnReset'),
    statsGrid: $('#statsGrid'),
    barChart: $('#barChart'),
    donut: $('#donut'),
    donutTotal: $('#donutTotal'),
    donutLegend: $('#donutLegend'),
    ticketsSummary: $('#ticketsSummary'),
    statusTabs: $('#statusTabs'),
    priorityFilter: $('#priorityFilter'),
    ticketsBody: $('#ticketsBody'),
    ticketsEmpty: $('#ticketsEmpty'),
    clearTicketFilters: $('#clearTicketFilters'),
    ticketsInfo: $('#ticketsInfo'),
    attentionList: $('#attentionList'),
    kbGrid: $('#kbGrid'),
    ticketOverlay: $('#ticketOverlay'),
    ticketModal: $('#ticketOverlay .modal'),
    ticketForm: $('#ticketForm'),
    newTicketClose: $('#newTicketClose'),
    newTicketCancel: $('#newTicketCancel'),
    fTitulo: $('#fTitulo'),
    fSolicitante: $('#fSolicitante'),
    fSetor: $('#fSetor'),
    fCategoria: $('#fCategoria'),
    fDescricao: $('#fDescricao'),
    errTitulo: $('#errTitulo'),
    errSolicitante: $('#errSolicitante'),
    errDescricao: $('#errDescricao'),
    charCount: $('#charCount'),
    articleOverlay: $('#articleOverlay'),
    articleHero: $('#articleHero'),
    articleClose: $('#articleClose'),
    articleIconUse: $('#articleIconUse'),
    articleMeta: $('#articleMeta'),
    articleTitle: $('#articleTitle'),
    articleBody: $('#articleBody'),
    detailOverlay: $('#detailOverlay'),
    detailDrawer: $('#detailDrawer'),
    detailTop: $('#detailTop'),
    detailBody: $('#detailBody'),
    detailFooter: $('#detailFooter'),
    toast: $('#toast'),
    themeToggle: $('#themeToggle')
  };

  function temaEscuro() {
    return document.documentElement.dataset.theme === 'dark';
  }

  function atualizarBotaoTema() {
    const escuro = temaEscuro();
    if (dom.themeToggle) {
      dom.themeToggle.setAttribute('aria-pressed', String(escuro));
      dom.themeToggle.setAttribute('aria-label', escuro ? 'Ativar tema claro' : 'Ativar tema escuro');
      dom.themeToggle.setAttribute('title', escuro ? 'Mudar para tema claro' : 'Mudar para tema escuro');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', escuro ? '#0a1120' : '#eef2f8');
  }

  /* ======================================================================
     Utilidades
     ====================================================================== */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(name, extraClass) {
    return `<svg class="ui-icon${extraClass ? ' ' + extraClass : ''}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function inicioDoDia(ts) {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function iniciais(nome) {
    const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return '?';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function avatarCores(nome, seed) {
    let soma = seed || 0;
    for (let i = 0; i < nome.length; i++) soma += nome.charCodeAt(i);
    return AVATARES[soma % AVATARES.length];
  }

  function formatarHoras(horas) {
    if (horas < 1) return `${Math.max(1, Math.round(horas * 60))}min`;
    if (horas < 24) {
      const h = Math.floor(horas);
      const m = Math.round((horas - h) * 60);
      return m >= 60 ? `${h + 1}h` : (m > 0 ? `${h}h ${m}min` : `${h}h`);
    }
    const d = Math.floor(horas / 24);
    const h = Math.round(horas % 24);
    return h > 0 ? `${d}d ${h}h` : `${d}d`;
  }

  function formatarDuracao(ms) {
    const totalMin = Math.max(0, Math.floor(ms / MINUTO));
    if (totalMin < 1) return 'menos de 1min';
    if (totalMin < 60) return `${totalMin}min`;
    const totalH = Math.floor(totalMin / 60);
    if (totalH < 24) {
      const m = totalMin % 60;
      return m > 0 ? `${totalH}h ${m}min` : `${totalH}h`;
    }
    const d = Math.floor(totalH / 24);
    const h = totalH % 24;
    return h > 0 ? `${d}d ${h}h` : `${d}d`;
  }

  function formatarQuando(ts) {
    const diff = Date.now() - ts;
    if (diff < MINUTO) return 'agora';
    if (diff < HORA) return `há ${Math.floor(diff / MINUTO)}min`;
    if (diff < 24 * HORA) return `há ${formatarDuracao(diff)}`;
    return `${dataCurta(ts)} às ${horaCurta(ts)}`;
  }

  function dataCurta(ts) {
    const d = new Date(ts);
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
  }

  function horaCurta(ts) {
    const d = new Date(ts);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function dataHora(ts) {
    const d = new Date(ts);
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} às ${horaCurta(ts)}`;
  }

  function statusLabel(status) {
    return (DADOS.status[status] || { label: status }).label;
  }

  function prioridadeLabel(prioridade) {
    return (DADOS.prioridades[prioridade] || { label: prioridade }).label;
  }

  /* ======================================================================
     Dados / persistência
     ====================================================================== */
  function normalizarTicket(base, agora) {
    const resolvido = base.resolvidoHa != null ? agora - base.resolvidoHa * HORA : null;
    return {
      ref: base.ref,
      titulo: base.titulo,
      solicitante: base.solicitante,
      setor: base.setor,
      categoria: base.categoria,
      prioridade: base.prioridade,
      status: base.status,
      abertoEm: agora - base.abertoHa * HORA,
      resolvidoEm: resolvido,
      descricao: base.descricao,
      comentarios: (base.comentarios || []).map((c) => ({
        autor: c.autor,
        texto: c.texto,
        em: agora - c.ha * HORA
      }))
    };
  }

  function criarDadosIniciais() {
    const agora = Date.now();
    return DADOS.chamados.map((c) => normalizarTicket(c, agora)).sort((a, b) => b.abertoEm - a.abertoEm);
  }

  function carregarTickets() {
    try {
      const bruto = localStorage.getItem(STORAGE_KEY);
      if (bruto) {
        const salvo = JSON.parse(bruto);
        if (salvo && salvo.versao === 1 && Array.isArray(salvo.tickets) && salvo.tickets.length) {
          return salvo.tickets;
        }
      }
    } catch (erro) {
      /* localStorage indisponível ou conteúdo inválido: segue com a demo */
    }
    return criarDadosIniciais();
  }

  function salvarTickets() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ versao: 1, salvoEm: Date.now(), tickets: state.tickets }));
    } catch (erro) {
      /* modo privado ou file:// restrito: a demonstração continua em memória */
    }
  }

  function proximoRef() {
    const maior = state.tickets.reduce((max, t) => {
      const n = parseInt(String(t.ref).replace(/\D/g, ''), 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 1000);
    return `TK-${maior + 1}`;
  }

  function acharTicket(ref) {
    return state.tickets.find((t) => t.ref === ref) || null;
  }

  /* ======================================================================
     SLA / status
     ====================================================================== */
  function infoSla(ticket, agora) {
    const limite = ticket.abertoEm + DADOS.prioridades[ticket.prioridade].horas * HORA;
    if (ticket.status === 'resolvido') {
      const fim = ticket.resolvidoEm || limite;
      const dentro = fim <= limite;
      return {
        tipo: 'done',
        classe: 'sla-done',
        chip: 'sla-chip--ok',
        icone: 'check',
        texto: dentro ? `Resolvido em ${formatarDuracao(fim - ticket.abertoEm)}` : `Resolvido com atraso`,
        restante: 0,
        atrasado: !dentro,
        risco: false
      };
    }
    const restante = limite - agora;
    const janela = limite - ticket.abertoEm;
    if (restante <= 0) {
      return {
        tipo: 'late',
        classe: 'sla-late',
        chip: 'sla-chip--late',
        icone: 'alert',
        texto: `Atrasado ${formatarDuracao(-restante)}`,
        restante,
        atrasado: true,
        risco: true
      };
    }
    if (restante <= janela * 0.25 || restante <= 2 * HORA) {
      return {
        tipo: 'risk',
        classe: 'sla-risk',
        chip: 'sla-chip--risk',
        icone: 'alert',
        texto: `Vence em ${formatarDuracao(restante)}`,
        restante,
        atrasado: false,
        risco: true
      };
    }
    return {
      tipo: 'ok',
      classe: 'sla-ok',
      chip: 'sla-chip--ok',
      icone: 'clock',
      texto: `Vence em ${formatarDuracao(restante)}`,
      restante,
      atrasado: false,
      risco: false
    };
  }

  function resumoTickets(agora) {
    const abertos = state.tickets.filter((t) => t.status !== 'resolvido');
    const resolvidos = state.tickets.filter((t) => t.status === 'resolvido');
    const analise = abertos.map((t) => ({ ticket: t, sla: infoSla(t, agora) }));
    return {
      abertos,
      resolvidos,
      analise,
      emAtendimento: state.tickets.filter((t) => t.status === 'andamento'),
      aguardando: state.tickets.filter((t) => t.status === 'aguardando'),
      atrasados: analise.filter((i) => i.sla.atrasado).length,
      risco: analise.filter((i) => i.sla.risco && !i.sla.atrasado).length,
      criticosAbertos: abertos.filter((t) => t.prioridade === 'critica').length,
      novos24h: abertos.filter((t) => agora - t.abertoEm <= 24 * HORA).length,
      resolvidosNoPrazo: resolvidos.filter((t) => infoSla(t, agora).tipo === 'done').length
    };
  }

  /* ======================================================================
     Renderização: estatísticas, gráficos, sidebar
     ====================================================================== */
  function renderStats(resumo) {
    const cards = [
      {
        cor: 'blue',
        icone: 'ticket',
        label: 'Chamados abertos',
        valor: resumo.abertos.length,
        foot: `${resumo.novos24h} abertos nas últimas 24h`
      },
      {
        cor: 'amber',
        icone: 'clock',
        label: 'Em atendimento',
        valor: resumo.emAtendimento.length,
        foot: `${resumo.aguardando.length} aguardando retorno`
      },
      {
        cor: 'rose',
        icone: 'alert',
        label: 'SLA em risco',
        valor: resumo.atrasados + resumo.risco,
        foot: `${resumo.atrasados} atrasado${resumo.atrasados === 1 ? '' : 's'} · ${resumo.risco} perto do prazo`
      },
      {
        cor: 'teal',
        icone: 'check',
        label: 'Resolvidos',
        valor: resumo.resolvidos.length,
        foot: `${resumo.resolvidosNoPrazo} dentro do SLA`
      }
    ];

    dom.statsGrid.innerHTML = cards.map((c, i) => `
      <article class="stat-card stat-card--${c.cor}" style="--d:${i}">
        <div class="stat-top">
          <span class="stat-label">${c.label}</span>
          <span class="stat-icon">${icon(c.icone)}</span>
        </div>
        <div class="stat-value">${c.valor}</div>
        <div class="stat-foot"><i class="stat-dot" aria-hidden="true"></i><span>${c.foot}</span></div>
      </article>
    `).join('');
  }

  function renderBarChart(agora) {
    const hoje = inicioDoDia(agora);
    const dias = [];
    for (let i = 6; i >= 0; i--) {
      const inicio = new Date(hoje);
      inicio.setDate(inicio.getDate() - i);
      const fim = new Date(inicio);
      fim.setDate(fim.getDate() + 1);
      const criados = state.tickets.filter((t) => t.abertoEm >= inicio.getTime() && t.abertoEm < fim.getTime()).length;
      const resolvidos = state.tickets.filter((t) => t.resolvidoEm && t.resolvidoEm >= inicio.getTime() && t.resolvidoEm < fim.getTime()).length;
      dias.push({
        rotulo: i === 0 ? 'hoje' : DIAS_SEMANA[inicio.getDay()],
        nome: inicio.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }),
        criados,
        resolvidos
      });
    }
    const maximo = Math.max(1, ...dias.map((d) => Math.max(d.criados, d.resolvidos)));

    dom.barChart.innerHTML = dias.map((d) => {
      const hCriados = d.criados === 0 ? 3 : Math.max(7, Math.round((d.criados / maximo) * 100));
      const hResolvidos = d.resolvidos === 0 ? 3 : Math.max(7, Math.round((d.resolvidos / maximo) * 100));
      return `
        <div class="bar-group" title="${escapeHtml(d.nome)}: ${d.criados} criado(s), ${d.resolvidos} resolvido(s)">
          <div class="bar-pair">
            <span class="bar bar--created${d.criados === 0 ? ' is-zero' : ''}" style="height:${hCriados}%"></span>
            <span class="bar bar--resolved${d.resolvidos === 0 ? ' is-zero' : ''}" style="height:${hResolvidos}%"></span>
          </div>
          <span class="bar-day">${d.rotulo}</span>
        </div>
      `;
    }).join('');

    dom.barChart.setAttribute(
      'aria-label',
      `Chamados dos últimos 7 dias: ${dias.map((d) => `${d.rotulo}, ${d.criados} criados e ${d.resolvidos} resolvidos`).join('; ')}.`
    );
  }

  function renderDonut(agora) {
    const total = state.tickets.length || 1;
    const contagem = DADOS.categorias.map((cat) => ({
      nome: cat,
      qtd: state.tickets.filter((t) => t.categoria === cat).length
    })).filter((c) => c.qtd > 0).sort((a, b) => b.qtd - a.qtd);

    const NS = 'http://www.w3.org/2000/svg';
    const segmentos = $$('.donut-seg', dom.donut);
    segmentos.forEach((s) => s.remove());

    let acumulado = 0;
    contagem.forEach((c, i) => {
      const pct = (c.qtd / total) * 100;
      const circle = document.createElementNS(NS, 'circle');
      circle.setAttribute('class', 'donut-seg');
      circle.setAttribute('cx', '21');
      circle.setAttribute('cy', '21');
      circle.setAttribute('r', '15.9155');
      circle.setAttribute('stroke', CORES_CATEGORIA[i % CORES_CATEGORIA.length]);
      circle.setAttribute('stroke-dasharray', `${pct.toFixed(2)} ${(100 - pct).toFixed(2)}`);
      circle.setAttribute('stroke-dashoffset', (-acumulado).toFixed(2));
      const title = document.createElementNS(NS, 'title');
      title.textContent = `${c.nome}: ${c.qtd} chamado(s) (${Math.round(pct)}%)`;
      circle.appendChild(title);
      dom.donut.appendChild(circle);
      acumulado += pct;
    });

    dom.donutTotal.textContent = state.tickets.length;
    dom.donutLegend.innerHTML = contagem.map((c, i) => {
      const pct = Math.round((c.qtd / total) * 100);
      return `
        <li>
          <span class="legend-dot" style="background:${CORES_CATEGORIA[i % CORES_CATEGORIA.length]}"></span>
          <span class="legend-name" title="${escapeHtml(c.nome)}">${escapeHtml(c.nome)}</span>
          <span class="legend-val">${c.qtd}<small>${pct}%</small></span>
        </li>
      `;
    }).join('');
  }

  function renderSidebar(resumo) {
    const abertos = resumo.abertos.length;
    dom.navTicketCount.textContent = abertos;

    const problemas = resumo.atrasados + resumo.risco;
    const dentro = Math.max(0, abertos - problemas);
    const pct = abertos ? Math.round((dentro / abertos) * 100) : 100;
    dom.sidebarSlaFill.style.width = `${pct}%`;

    if (!abertos) {
      dom.sidebarSlaText.textContent = 'Fila zerada';
      dom.sidebarSlaSub.textContent = 'Nenhum chamado aberto no momento';
    } else if (resumo.atrasados > 0) {
      dom.sidebarSlaText.textContent = `${resumo.atrasados} chamado${resumo.atrasados === 1 ? '' : 's'} atrasado${resumo.atrasados === 1 ? '' : 's'}`;
      dom.sidebarSlaSub.textContent = `${pct}% da fila dentro do SLA · ${resumo.risco} em risco`;
    } else if (resumo.risco > 0) {
      dom.sidebarSlaText.textContent = `${resumo.risco} prazo${resumo.risco === 1 ? '' : 's'} por vencer`;
      dom.sidebarSlaSub.textContent = `${pct}% da fila dentro do SLA`;
    } else {
      dom.sidebarSlaText.textContent = 'SLA sob controle';
      dom.sidebarSlaSub.textContent = `${pct}% da fila dentro do prazo`;
    }
  }

  /* ======================================================================
     Renderização: tabela de chamados
     ====================================================================== */
  function ticketsFiltrados() {
    const q = state.filters.query.trim().toLowerCase();
    return state.tickets
      .filter((t) => state.filters.status === 'todos' || t.status === state.filters.status)
      .filter((t) => state.filters.priority === 'todas' || t.prioridade === state.filters.priority)
      .filter((t) => {
        if (!q) return true;
        const alvo = `${t.ref} ${t.titulo} ${t.solicitante} ${t.setor} ${t.categoria} ${t.descricao}`.toLowerCase();
        return alvo.includes(q);
      })
      .sort((a, b) => b.abertoEm - a.abertoEm);
  }

  function statusTabsInfo() {
    const c = (fn) => state.tickets.filter(fn).length;
    return [
      { id: 'todos', label: 'Todos', qtd: state.tickets.length },
      { id: 'aberto', label: 'Abertos', qtd: c((t) => t.status === 'aberto') },
      { id: 'andamento', label: 'Em atendimento', qtd: c((t) => t.status === 'andamento') },
      { id: 'aguardando', label: 'Aguardando', qtd: c((t) => t.status === 'aguardando') },
      { id: 'resolvido', label: 'Resolvidos', qtd: c((t) => t.status === 'resolvido') }
    ];
  }

  function renderTickets(agora) {
    dom.statusTabs.innerHTML = statusTabsInfo().map((tab) => `
      <button type="button" class="tab-btn${state.filters.status === tab.id ? ' is-active' : ''}" data-status="${tab.id}" aria-pressed="${state.filters.status === tab.id}">
        ${tab.label}<span class="tab-count">${tab.qtd}</span>
      </button>
    `).join('');

    dom.priorityFilter.value = state.filters.priority;

    const lista = ticketsFiltrados();
    dom.ticketsEmpty.hidden = lista.length > 0;

    dom.ticketsBody.innerHTML = lista.map((t, i) => {
      const sla = infoSla(t, agora);
      const [bg, fg] = avatarCores(t.solicitante, i);
      return `
        <tr data-ref="${escapeHtml(t.ref)}" tabindex="0" aria-label="${escapeHtml(t.ref)}: ${escapeHtml(t.titulo)}. Abrir detalhes">
          <td class="cell-ticket">
            <div class="ticket-main">
              <span class="ticket-ref">${escapeHtml(t.ref)}</span>
              <span class="ticket-title">${escapeHtml(t.titulo)}</span>
              <span class="ticket-cat">${escapeHtml(t.categoria)}</span>
            </div>
          </td>
          <td class="cell-requester">
            <div class="requester">
              <span class="avatar" style="--av-bg:${bg};--av-fg:${fg}" aria-hidden="true">${escapeHtml(iniciais(t.solicitante))}</span>
              <span class="requester-info">
                <strong>${escapeHtml(t.solicitante)}</strong>
                <small>${escapeHtml(t.setor)}</small>
              </span>
            </div>
          </td>
          <td class="cell-priority"><span class="pill pill--${t.prioridade}">${escapeHtml(prioridadeLabel(t.prioridade))}</span></td>
          <td class="cell-status"><span class="pill pill--${t.status}">${escapeHtml(statusLabel(t.status))}</span></td>
          <td class="cell-sla"><span class="sla-cell ${sla.classe}">${icon(sla.icone)}${escapeHtml(sla.texto)}</span></td>
          <td class="cell-action">
            <button type="button" class="row-open" aria-label="Abrir chamado ${escapeHtml(t.ref)}">${icon('arrow-up-right')}</button>
          </td>
        </tr>
      `;
    }).join('');

    const total = state.tickets.length;
    const filtrosAtivos = state.filters.status !== 'todos' || state.filters.priority !== 'todas' || state.filters.query.trim() !== '';
    dom.ticketsInfo.textContent = filtrosAtivos
      ? `Mostrando ${lista.length} de ${total} chamados`
      : `${total} chamados no total · ordenados pelos mais recentes`;

    const abertos = state.tickets.filter((t) => t.status !== 'resolvido').length;
    const attention = state.tickets.filter((t) => t.status !== 'resolvido' && infoSla(t, agora).risco).length;
    dom.ticketsSummary.textContent = `${abertos} em aberto · ${attention} pedem atenção agora`;
  }

  function renderAttention(agora, resumo) {
    const ordenados = resumo.analise.slice().sort((a, b) => a.sla.restante - b.sla.restante);
    const destaque = ordenados.slice(0, 3);

    if (!destaque.length) {
      dom.attentionList.innerHTML = '<div class="attention-empty">Nenhum chamado aberto. A fila está zerada!</div>';
      return;
    }

    dom.attentionList.innerHTML = destaque.map(({ ticket: t, sla }) => `
      <button type="button" class="attention-item" data-ref="${escapeHtml(t.ref)}">
        <span class="attention-top">
          <span class="attention-ref">${icon('clock')}${escapeHtml(t.ref)}</span>
          <span class="pill pill--${t.prioridade}">${escapeHtml(prioridadeLabel(t.prioridade))}</span>
        </span>
        <span class="attention-title">${escapeHtml(t.titulo)}</span>
        <span class="attention-meta">
          <span>${escapeHtml(t.setor)} · ${escapeHtml(t.solicitante)}</span>
          <span class="sla-chip ${sla.chip}">${icon(sla.icone)}${escapeHtml(sla.texto)}</span>
        </span>
      </button>
    `).join('');
  }

  /* ======================================================================
     Base de conhecimento
     ====================================================================== */
  function renderKb() {
    dom.kbGrid.innerHTML = DADOS.artigos.map((a) => `
      <button type="button" class="article-card" data-article="${escapeHtml(a.id)}" data-cor="${escapeHtml(a.cor)}">
        <span class="article-top">
          <span class="article-icon">${icon(a.icone)}</span>
          <span class="article-time">${escapeHtml(a.tempo)}</span>
        </span>
        <h3>${escapeHtml(a.titulo)}</h3>
        <p>${escapeHtml(a.resumo)}</p>
        <span class="article-link">Ler passo a passo ${icon('arrow-right')}</span>
      </button>
    `).join('');
  }

  function abrirArtigo(id, origem) {
    const artigo = DADOS.artigos.find((a) => a.id === id);
    if (!artigo) return;
    state.lastFocus = origem || document.activeElement;
    dom.articleHero.setAttribute('data-cor', artigo.cor);
    dom.articleIconUse.setAttribute('href', `#i-${artigo.icone}`);
    dom.articleMeta.textContent = `${artigo.categoria} · ${artigo.tempo}`;
    dom.articleTitle.textContent = artigo.titulo;
    dom.articleBody.innerHTML = `
      <ol class="article-steps">
        ${artigo.passos.map((p, i) => `
          <li><span class="step-n">${i + 1}</span><span>${escapeHtml(p)}</span></li>
        `).join('')}
      </ol>
      <div class="article-tip"><strong>Dica da TI</strong>${escapeHtml(artigo.dica)}</div>
    `;
    abrirOverlay(dom.articleOverlay, $('#articleOverlay .modal'));
  }

  /* ======================================================================
     Drawer de detalhes
     ====================================================================== */
  function badgePrioridade(p) {
    return `<span class="pill pill--${p}">${escapeHtml(prioridadeLabel(p))}</span>`;
  }

  function badgeStatus(s) {
    return `<span class="pill pill--${s}">${escapeHtml(statusLabel(s))}</span>`;
  }

  function montarTimeline(ticket, agora) {
    const eventos = [{
      em: ticket.abertoEm,
      titulo: 'Chamado aberto',
      texto: `${ticket.solicitante} registrou o chamado no setor ${ticket.setor}.`,
      done: true
    }];

    ticket.comentarios.forEach((c) => {
      eventos.push({
        em: c.em,
        titulo: c.autor,
        texto: c.texto,
        done: c.autor === 'Isac Santos'
      });
    });

    if (ticket.status === 'resolvido' && ticket.resolvidoEm) {
      eventos.push({
        em: ticket.resolvidoEm,
        titulo: 'Chamado resolvido',
        texto: `Atendimento encerrado por Isac Santos · ${infoSla(ticket, agora).texto.toLowerCase()}.`,
        done: true
      });
    }

    eventos.sort((a, b) => a.em - b.em);

    return `
      <ul class="timeline">
        ${eventos.map((e) => `
          <li class="tl-item${e.done ? ' tl-item--done' : ''}">
            <div class="tl-head">
              <strong>${escapeHtml(e.titulo)}</strong>
              <span class="tl-when" title="${escapeHtml(dataHora(e.em))}">${escapeHtml(formatarQuando(e.em))}</span>
            </div>
            <p class="tl-text">${escapeHtml(e.texto)}</p>
          </li>
        `).join('')}
      </ul>
    `;
  }

  function acoesDoStatus(ticket) {
    const acoes = [];
    if (ticket.status === 'aberto') {
      acoes.push({ status: 'andamento', classe: 'btn-action--primary', icone: 'clock', label: 'Iniciar atendimento' });
      acoes.push({ status: 'resolvido', classe: 'btn-action--success', icone: 'check', label: 'Resolver chamado' });
    } else if (ticket.status === 'andamento') {
      acoes.push({ status: 'aguardando', classe: '', icone: 'clock', label: 'Aguardar retorno' });
      acoes.push({ status: 'resolvido', classe: 'btn-action--success', icone: 'check', label: 'Resolver chamado' });
    } else if (ticket.status === 'aguardando') {
      acoes.push({ status: 'andamento', classe: 'btn-action--primary', icone: 'clock', label: 'Retomar atendimento' });
      acoes.push({ status: 'resolvido', classe: 'btn-action--success', icone: 'check', label: 'Resolver chamado' });
    } else {
      acoes.push({ status: 'aberto', classe: 'btn-action--primary', icone: 'refresh', label: 'Reabrir chamado' });
    }
    return acoes;
  }

  function renderDrawer() {
    const ticket = acharTicket(state.selectedRef);
    if (!ticket) return;
    const agora = Date.now();
    const sla = infoSla(ticket, agora);
    const limite = ticket.abertoEm + DADOS.prioridades[ticket.prioridade].horas * HORA;

    dom.detailTop.innerHTML = `
      <div class="drawer-top">
        <div class="drawer-top-row">
          <span class="drawer-ref">${icon('ticket')}${escapeHtml(ticket.ref)}</span>
          <button type="button" class="icon-btn" data-close-drawer aria-label="Fechar detalhes do chamado">
            ${icon('x')}
          </button>
        </div>
        <h2 class="drawer-title" id="detailTitle">${escapeHtml(ticket.titulo)}</h2>
        <div class="drawer-badges">
          ${badgePrioridade(ticket.prioridade)}
          ${badgeStatus(ticket.status)}
          <span class="sla-chip ${sla.chip}">${icon(sla.icone)}${escapeHtml(sla.texto)}</span>
        </div>
      </div>
    `;

    dom.detailBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-cell"><span>Solicitante</span><strong>${escapeHtml(ticket.solicitante)}</strong></div>
        <div class="detail-cell"><span>Setor</span><strong>${escapeHtml(ticket.setor)}</strong></div>
        <div class="detail-cell"><span>Categoria</span><strong>${escapeHtml(ticket.categoria)}</strong></div>
        <div class="detail-cell"><span>Abertura</span><strong>${escapeHtml(dataHora(ticket.abertoEm))}</strong></div>
        <div class="detail-cell"><span>Prazo de SLA</span><strong>${escapeHtml(dataHora(limite))}</strong></div>
        <div class="detail-cell"><span>Prioridade</span><strong>${escapeHtml(prioridadeLabel(ticket.prioridade))} · ${DADOS.prioridades[ticket.prioridade].horas}h</strong></div>
      </div>

      <div>
        <h3 class="detail-section-title">Descrição do problema</h3>
        <p class="desc-box">${escapeHtml(ticket.descricao)}</p>
      </div>

      <div>
        <h3 class="detail-section-title">Histórico e comentários (${ticket.comentarios.length})</h3>
        ${montarTimeline(ticket, agora)}
      </div>
    `;

    dom.detailFooter.innerHTML = `
      <form class="comment-form" id="commentForm" novalidate>
        <label class="sr-only" for="commentInput">Adicionar comentário ao chamado</label>
        <input type="text" id="commentInput" name="comentario" maxlength="280" placeholder="Escreva uma atualização para o chamado..." autocomplete="off">
        <button type="submit" class="send-btn" aria-label="Enviar comentário">${icon('send')}</button>
      </form>
      <div class="drawer-actions">
        ${acoesDoStatus(ticket).map((a) => `
          <button type="button" class="btn-action ${a.classe}" data-action-status="${a.status}">${icon(a.icone)}<span>${a.label}</span></button>
        `).join('')}
      </div>
    `;
  }

  function abrirDetalhe(ref, origem) {
    const ticket = acharTicket(ref);
    if (!ticket) return;
    state.selectedRef = ref;
    state.lastFocus = origem || document.activeElement;
    renderDrawer();
    abrirOverlay(dom.detailOverlay, dom.detailDrawer);
  }

  function alterarStatus(novoStatus) {
    const ticket = acharTicket(state.selectedRef);
    if (!ticket || ticket.status === novoStatus) return;
    const anterior = ticket.status;
    ticket.status = novoStatus;
    ticket.resolvidoEm = novoStatus === 'resolvido' ? Date.now() : null;
    ticket.comentarios.push({
      autor: 'Isac Santos',
      texto: `Status alterado de “${statusLabel(anterior)}” para “${statusLabel(novoStatus)}”.`,
      em: Date.now()
    });
    salvarTickets();
    renderTudo();
    renderDrawer();
    const mensagens = {
      andamento: `${ticket.ref} está em atendimento`,
      aguardando: `${ticket.ref} aguardando retorno`,
      resolvido: `${ticket.ref} resolvido com sucesso`,
      aberto: `${ticket.ref} reaberto`
    };
    mostrarToast(mensagens[novoStatus] || 'Status atualizado');
  }

  /* ======================================================================
     Overlays / foco
     ====================================================================== */
  function abrirOverlay(overlay, painel) {
    if (!overlay) return;
    overlay.hidden = false;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      if (painel) painel.focus({ preventScroll: true });
    }));
  }

  function fecharOverlay(overlay, devolverFoco) {
    if (!overlay || overlay.hidden) return;
    overlay.classList.remove('is-open');
    const encerrar = () => {
      overlay.hidden = true;
      if (!$('.overlay.is-open')) document.body.classList.remove('no-scroll');
    };
    const painel = $('.modal, .drawer', overlay);
    if (painel) {
      let feito = false;
      const aoTerminar = (ev) => {
        if (ev.target !== painel) return;
        if (feito) return;
        feito = true;
        painel.removeEventListener('transitionend', aoTerminar);
        encerrar();
      };
      painel.addEventListener('transitionend', aoTerminar);
      setTimeout(() => { if (!feito) { feito = true; encerrar(); } }, 380);
    } else {
      encerrar();
    }
    if (devolverFoco !== false && state.lastFocus && typeof state.lastFocus.focus === 'function') {
      const alvo = state.lastFocus;
      setTimeout(() => alvo.focus({ preventScroll: true }), 40);
    }
    if (overlay === dom.detailOverlay) state.selectedRef = null;
  }

  function overlayAberto() {
    return $$('.overlay.is-open')[0] || $$('.overlay:not([hidden])')[0] || null;
  }

  function mostrarToast(mensagem) {
    if (!dom.toast) return;
    const span = $('span', dom.toast);
    if (span) span.textContent = mensagem;
    dom.toast.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => dom.toast.classList.remove('is-visible'), 2800);
  }

  /* ======================================================================
     Modal: novo chamado
     ====================================================================== */
  function prepararSelects() {
    if (state.selectsReady) return;
    dom.fSetor.innerHTML = DADOS.setores.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
    dom.fCategoria.innerHTML = DADOS.categorias.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    state.selectsReady = true;
  }

  function atualizarContador() {
    const n = dom.fDescricao.value.length;
    dom.charCount.textContent = `${n} / 600`;
  }

  function limparErros() {
    [dom.errTitulo, dom.errSolicitante, dom.errDescricao].forEach((p) => { p.textContent = ''; });
    [dom.fTitulo, dom.fSolicitante, dom.fDescricao].forEach((campo) => campo.classList.remove('has-error'));
  }

  function abrirNovoChamado() {
    prepararSelects();
    limparErros();
    state.lastFocus = document.activeElement;
    atualizarContador();
    abrirOverlay(dom.ticketOverlay, dom.ticketModal);
    setTimeout(() => dom.fTitulo.focus({ preventScroll: true }), 80);
  }

  function validarFormulario() {
    limparErros();
    let primeiro = null;
    const titulo = dom.fTitulo.value.trim();
    const solicitante = dom.fSolicitante.value.trim();
    const descricao = dom.fDescricao.value.trim();

    if (titulo.length < 5) {
      dom.errTitulo.textContent = 'Descreva o problema com pelo menos 5 caracteres.';
      dom.fTitulo.classList.add('has-error');
      primeiro = primeiro || dom.fTitulo;
    }
    if (solicitante.length < 2) {
      dom.errSolicitante.textContent = 'Informe o nome de quem abriu o chamado.';
      dom.fSolicitante.classList.add('has-error');
      primeiro = primeiro || dom.fSolicitante;
    }
    if (descricao.length < 10) {
      dom.errDescricao.textContent = 'Conte um pouco mais sobre o problema (mínimo de 10 caracteres).';
      dom.fDescricao.classList.add('has-error');
      primeiro = primeiro || dom.fDescricao;
    }
    if (primeiro) {
      primeiro.focus();
      return null;
    }
    const prioridadeEl = $('input[name="prioridade"]:checked', dom.ticketForm);
    return {
      titulo,
      solicitante,
      setor: dom.fSetor.value,
      categoria: dom.fCategoria.value,
      prioridade: prioridadeEl ? prioridadeEl.value : 'media',
      descricao
    };
  }

  function enviarChamado(ev) {
    ev.preventDefault();
    const dados = validarFormulario();
    if (!dados) return;

    const ticket = {
      ref: proximoRef(),
      titulo: dados.titulo,
      solicitante: dados.solicitante,
      setor: dados.setor,
      categoria: dados.categoria,
      prioridade: dados.prioridade,
      status: 'aberto',
      abertoEm: Date.now(),
      resolvidoEm: null,
      descricao: dados.descricao,
      comentarios: [{
        autor: 'Isac Santos',
        texto: 'Chamado registrado e encaminhado para triagem da equipe de TI.',
        em: Date.now()
      }]
    };

    state.tickets.push(ticket);
    salvarTickets();
    dom.ticketForm.reset();
    limparErros();
    atualizarContador();
    fecharOverlay(dom.ticketOverlay);
    renderTudo();
    mostrarToast(`${ticket.ref} aberto com sucesso`);
  }

  /* ======================================================================
     Sidebar mobile / navegação
     ====================================================================== */
  function abrirSidebar() {
    dom.sidebar.classList.add('is-open');
    dom.backdrop.hidden = false;
    dom.menuToggle.setAttribute('aria-expanded', 'true');
  }

  function fecharSidebar(devolverFoco) {
    if (!dom.sidebar.classList.contains('is-open')) return;
    dom.sidebar.classList.remove('is-open');
    dom.backdrop.hidden = true;
    dom.menuToggle.setAttribute('aria-expanded', 'false');
    if (devolverFoco) dom.menuToggle.focus({ preventScroll: true });
  }

  function ativarNav(nav) {
    dom.navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === nav));
    const link = dom.navLinks.find((a) => a.dataset.nav === nav);
    if (link) dom.crumbNow.textContent = link.querySelector('span').textContent;
  }

  function configurarNavegacao() {
    dom.navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        ativarNav(link.dataset.nav);
        fecharSidebar(false);
      });
    });

    if ('IntersectionObserver' in window) {
      const secoes = ['visao', 'chamados', 'conhecimento'].map((id) => document.getElementById(id)).filter(Boolean);
      const observador = new IntersectionObserver((entradas) => {
        const visivel = entradas.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visivel) ativarNav(visivel.target.id);
      }, { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.2, 0.5] });
      secoes.forEach((s) => observador.observe(s));
    }
  }

  /* ======================================================================
     Eventos
     ====================================================================== */
  function configurarEventos() {
    if (dom.themeToggle) {
      dom.themeToggle.addEventListener('click', () => {
        const novo = temaEscuro() ? 'light' : 'dark';
        document.documentElement.dataset.theme = novo;
        try { localStorage.setItem('techdesk.theme', novo); } catch (erro) { /* ignora */ }
        atualizarBotaoTema();
      });
    }

    // Sidebar mobile
    dom.menuToggle.addEventListener('click', () => {
      if (dom.sidebar.classList.contains('is-open')) fecharSidebar(true);
      else abrirSidebar();
    });
    dom.sidebarClose.addEventListener('click', () => fecharSidebar(true));
    dom.backdrop.addEventListener('click', () => fecharSidebar(true));

    // Busca
    dom.q.addEventListener('input', () => {
      state.filters.query = dom.q.value;
      dom.clearSearch.hidden = dom.q.value.length === 0;
      dom.searchWrap.classList.toggle('has-value', dom.q.value.length > 0);
      renderTickets(Date.now());
    });
    dom.clearSearch.addEventListener('click', () => {
      dom.q.value = '';
      state.filters.query = '';
      dom.clearSearch.hidden = true;
      dom.searchWrap.classList.remove('has-value');
      renderTickets(Date.now());
      dom.q.focus();
    });
    dom.q.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && dom.q.value) {
        ev.stopPropagation();
        dom.q.value = '';
        state.filters.query = '';
        dom.clearSearch.hidden = true;
        dom.searchWrap.classList.remove('has-value');
        renderTickets(Date.now());
      }
    });

    document.addEventListener('keydown', (ev) => {
      const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
      if (ev.key === '/' && !digitando && !overlayAberto() && !dom.sidebar.classList.contains('is-open')) {
        ev.preventDefault();
        dom.q.focus();
        dom.q.select();
      }
      if (ev.key === 'Escape') {
        const overlay = overlayAberto();
        if (overlay) {
          ev.preventDefault();
          fecharOverlay(overlay);
        } else if (dom.sidebar.classList.contains('is-open')) {
          fecharSidebar(true);
        }
      }
    });

    // Abas e prioridade
    dom.statusTabs.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-status]');
      if (!btn) return;
      state.filters.status = btn.dataset.status;
      renderTickets(Date.now());
    });
    dom.priorityFilter.addEventListener('change', () => {
      state.filters.priority = dom.priorityFilter.value;
      renderTickets(Date.now());
    });
    dom.clearTicketFilters.addEventListener('click', () => {
      state.filters = { status: 'todos', priority: 'todas', query: '' };
      dom.q.value = '';
      dom.clearSearch.hidden = true;
      dom.searchWrap.classList.remove('has-value');
      renderTickets(Date.now());
    });

    // Tabela de chamados
    dom.ticketsBody.addEventListener('click', (ev) => {
      const linha = ev.target.closest('tr[data-ref]');
      if (linha) abrirDetalhe(linha.dataset.ref, linha);
    });
    dom.ticketsBody.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      const linha = ev.target.closest('tr[data-ref]');
      if (!linha) return;
      ev.preventDefault();
      abrirDetalhe(linha.dataset.ref, linha);
    });

    // Lista de atenção
    dom.attentionList.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-ref]');
      if (btn) abrirDetalhe(btn.dataset.ref, btn);
    });

    // Artigos
    dom.kbGrid.addEventListener('click', (ev) => {
      const card = ev.target.closest('[data-article]');
      if (card) abrirArtigo(card.dataset.article, card);
    });

    // Novo chamado
    dom.btnNew.addEventListener('click', abrirNovoChamado);
    dom.btnNewSidebar.addEventListener('click', () => {
      fecharSidebar(false);
      abrirNovoChamado();
    });
    dom.newTicketClose.addEventListener('click', () => fecharOverlay(dom.ticketOverlay));
    dom.newTicketCancel.addEventListener('click', () => fecharOverlay(dom.ticketOverlay));
    dom.ticketOverlay.addEventListener('mousedown', (ev) => {
      if (ev.target === dom.ticketOverlay) fecharOverlay(dom.ticketOverlay);
    });
    dom.ticketForm.addEventListener('submit', enviarChamado);
    [dom.fTitulo, dom.fSolicitante, dom.fDescricao].forEach((campo) => {
      campo.addEventListener('input', () => {
        campo.classList.remove('has-error');
        const erro = campo === dom.fTitulo ? dom.errTitulo : campo === dom.fSolicitante ? dom.errSolicitante : dom.errDescricao;
        if (erro) erro.textContent = '';
        if (campo === dom.fDescricao) atualizarContador();
      });
    });

    // Artigo
    dom.articleClose.addEventListener('click', () => fecharOverlay(dom.articleOverlay));
    dom.articleOverlay.addEventListener('mousedown', (ev) => {
      if (ev.target === dom.articleOverlay) fecharOverlay(dom.articleOverlay);
    });

    // Drawer de detalhes
    dom.detailOverlay.addEventListener('mousedown', (ev) => {
      if (ev.target === dom.detailOverlay) fecharOverlay(dom.detailOverlay);
    });
    dom.detailDrawer.addEventListener('click', (ev) => {
      const fechar = ev.target.closest('[data-close-drawer]');
      if (fechar) {
        fecharOverlay(dom.detailOverlay, false);
        return;
      }
      const acao = ev.target.closest('[data-action-status]');
      if (acao) alterarStatus(acao.dataset.actionStatus);
    });
    dom.detailFooter.addEventListener('submit', (ev) => {
      if (ev.target.id !== 'commentForm') return;
      ev.preventDefault();
      const ticket = acharTicket(state.selectedRef);
      if (!ticket) return;
      const input = $('#commentInput', dom.detailFooter);
      const texto = input ? input.value.trim() : '';
      if (!texto) {
        if (input) input.focus();
        return;
      }
      ticket.comentarios.push({ autor: 'Isac Santos', texto, em: Date.now() });
      salvarTickets();
      renderTudo();
      renderDrawer();
      const novoInput = $('#commentInput', dom.detailFooter);
      if (novoInput) novoInput.focus({ preventScroll: true });
      const scroll = dom.detailBody;
      scroll.scrollTop = scroll.scrollHeight;
      mostrarToast('Atualização adicionada ao chamado');
    });

    // Sino: resumo do que precisa de atenção
    dom.btnBell.addEventListener('click', () => {
      const resumo = resumoTickets(Date.now());
      const problemas = resumo.atrasados + resumo.risco;
      if (!resumo.abertos.length) {
        mostrarToast('Nenhum chamado aberto agora');
        return;
      }
      mostrarToast(problemas
        ? `${problemas} chamado${problemas === 1 ? '' : 's'} pede${problemas === 1 ? '' : 'm'} atenção agora`
        : `${resumo.abertos.length} chamados abertos, todos dentro do SLA`);
      const secao = document.getElementById('chamados');
      if (secao) secao.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Restaurar demonstração
    dom.btnReset.addEventListener('click', () => {
      const ok = window.confirm('Restaurar os dados de demonstração? As alterações salvas neste navegador serão apagadas.');
      if (!ok) return;
      try { localStorage.removeItem(STORAGE_KEY); } catch (erro) { /* ignora */ }
      state.tickets = criarDadosIniciais();
      state.filters = { status: 'todos', priority: 'todas', query: '' };
      dom.q.value = '';
      dom.clearSearch.hidden = true;
      dom.searchWrap.classList.remove('has-value');
      fecharOverlay(dom.detailOverlay, false);
      fecharSidebar(false);
      renderTudo();
      mostrarToast('Demonstração restaurada');
    });
  }

  /* ======================================================================
     Inicialização
     ====================================================================== */
  function renderTudo() {
    const agora = Date.now();
    const resumo = resumoTickets(agora);
    renderStats(resumo);
    renderBarChart(agora);
    renderDonut(agora);
    renderTickets(agora);
    renderAttention(agora, resumo);
    renderSidebar(resumo);
  }

  function iniciar() {
    state.tickets = carregarTickets();
    if (dom.hoje) {
      const texto = new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).replace(/\./g, '');
      dom.hoje.textContent = texto.charAt(0).toUpperCase() + texto.slice(1);
    }
    renderKb();
    atualizarBotaoTema();
    configurarEventos();
    configurarNavegacao();
    renderTudo();

    // Mantém os prazos de SLA vivos sem redesenhar a cada segundo.
    setInterval(() => {
      if (document.hidden) return;
      renderTudo();
      if (state.selectedRef && dom.detailOverlay.classList.contains('is-open')) renderDrawer();
    }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
