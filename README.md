# TechDesk — Central de Chamados de TI

Dashboard de suporte técnico em **HTML, CSS e JavaScript puro**, com visual profissional em azul-marinho e acentos azul/ciano e **temas claro e escuro**. Simula uma central de chamados completa com dados locais salvos no navegador.

| Tema claro | Tema escuro |
| --- | --- |
| ![TechDesk no tema claro](screenshots/light.jpg) | ![TechDesk no tema escuro](screenshots/dark.jpg) |

**Demo online:** [isacsantos01111-glitch.github.io/techdesk](https://isacsantos01111-glitch.github.io/techdesk/)  
**Portfólio:** [isacsantos01111-glitch.github.io/portifolio-principal](https://isacsantos01111-glitch.github.io/portifolio-principal/)

## Funcionalidades

- **Visão geral** com 4 indicadores (abertos, em atendimento, SLA em risco e resolvidos), gráfico de volume dos últimos 7 dias e donut por categoria.
- **14 chamados** de demonstração em 7 categorias, com solicitante, prioridade, status e prazo de SLA calculado em tempo real.
- **Lista de chamados** com busca sem acento, filtros por status e prioridade e abertura de detalhes.
- **Drawer de detalhes** com descrição, dados do chamado, linha do tempo, comentários, alteração de status e registro de atualização.
- **Novo chamado** em modal com validação de campos, prioridade, categoria e resumo em tempo real.
- **Base de conhecimento** com 3 artigos práticos (VPN, domínio/e-mail e impressora) em modal.
- **Painel "Precisa de atenção"** com chamados críticos ou com SLA estourado.
- **Dados salvos em `localStorage`** (`techdesk.demo.v1`), com botão para restaurar a demonstração.
- **Tema claro/escuro** com botão no topo, persistência em `localStorage` (`techdesk.theme`) e preferência inicial do sistema.
- Layout responsivo com sidebar off-canvas no mobile, foco visível, `aria-live`, `prefers-reduced-motion` e fontes locais (Plus Jakarta Sans, Instrument Serif e JetBrains Mono).

![TechDesk — página completa no tema claro](screenshots/full.jpg)

## Estrutura

```
index.html           estrutura, SVG sprite, modais e drawer
css/style.css        tokens dos temas claro/escuro, componentes e responsividade
js/dados.js          chamados, categorias, artigos e dados iniciais
js/script.js         estado, gráficos SVG, SLA, filtros, formulário e persistência
assets/fonts/        fontes locais em woff2
screenshots/         capturas dos temas claro e escuro
```

## Como abrir localmente

Abra `index.html` no navegador. O projeto é estático, funciona via `file://` ou GitHub Pages e não precisa de build. O botão de lua/sol alterna o tema; "Restaurar demo" na sidebar apaga as alterações salvas neste navegador.

## Créditos

Fontes Plus Jakarta Sans, Instrument Serif e JetBrains Mono sob licença SIL Open Font License. Chamados, pessoas e artigos são fictícios e servem apenas para demonstração.
