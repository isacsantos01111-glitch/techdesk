/* ==========================================================================
   TechDesk — dados de demonstração (categorias, artigos e chamados)
   Os horários são relativos ao momento em que a página é aberta pela primeira vez.
   ========================================================================== */
window.TECHDESK_DADOS = {
  categorias: [
    'Acesso e senha',
    'Rede e VPN',
    'Hardware',
    'Software',
    'Impressoras',
    'E-mail',
    'Sistemas'
  ],
  setores: [
    'Financeiro',
    'Comercial',
    'Recursos Humanos',
    'Operações',
    'Logística',
    'Administrativo',
    'Design',
    'Diretoria',
    'Atendimento',
    'Jurídico',
    'TI'
  ],
  prioridades: {
    critica: { label: 'Crítica', horas: 4 },
    alta: { label: 'Alta', horas: 8 },
    media: { label: 'Média', horas: 24 },
    baixa: { label: 'Baixa', horas: 48 }
  },
  status: {
    aberto: { label: 'Aberto' },
    andamento: { label: 'Em atendimento' },
    aguardando: { label: 'Aguardando' },
    resolvido: { label: 'Resolvido' }
  },
  artigos: [
    {
      id: 'vpn',
      icone: 'wifi',
      cor: 'azul',
      categoria: 'Rede e VPN',
      tempo: '3 min de leitura',
      titulo: 'VPN não conecta? Siga este checklist',
      resumo: 'Os quatro testes que resolvem a maioria dos erros de conexão remota.',
      passos: [
        'Confirme se a internet local está funcionando em outro site.',
        'Feche o cliente de VPN, aguarde 10 segundos e abra novamente como administrador.',
        'Troque o servidor de conexão e verifique se o certificado está válido.',
        'Se o erro continuar, envie o print para a TI com o horário exato da tentativa.'
      ],
      dica: 'Evite reiniciar o notebook no meio de uma reunião: anexe o print ao chamado antes de desconectar.'
    },
    {
      id: 'senha',
      icone: 'lock',
      cor: 'verde',
      categoria: 'Acesso e senha',
      tempo: '2 min de leitura',
      titulo: 'Redefinir senha do domínio com segurança',
      resumo: 'O passo a passo para voltar a acessar o e-mail e os sistemas internos.',
      passos: [
        'Acesse o portal de autoatendimento com o seu usuário corporativo.',
        'Escolha a opção “Esqueci minha senha” e confirme o código enviado ao seu e-mail ou celular.',
        'Crie uma senha com pelo menos 12 caracteres, letras, números e símbolo.',
        'Atualize a senha nos dispositivos móveis para evitar bloqueios futuros.'
      ],
      dica: 'Nunca compartilhe códigos de verificação. A equipe de TI não solicita sua senha por chat.'
    },
    {
      id: 'impressora',
      icone: 'printer',
      cor: 'ambar',
      categoria: 'Impressoras',
      tempo: '2 min de leitura',
      titulo: 'Impressora na rede não aparece na lista',
      resumo: 'Como reconectar a fila de impressão sem precisar trocar o driver.',
      passos: [
        'Confirme se a impressora está ligada e na mesma rede do notebook.',
        'Remova a fila antiga em “Impressoras e scanners”.',
        'Adicione novamente pelo endereço de rede informado no selo da impressora.',
        'Imprima uma página de teste; se falhar, registre o código de erro no chamado.'
      ],
      dica: 'Antes de reinstalar o driver, tente limpar a fila de impressão — muitos erros são só trabalhos presos.'
    }
  ],
  chamados: [
    {
      ref: 'TK-1048',
      titulo: 'Notebook não conecta ao Wi-Fi após atualização',
      solicitante: 'Marina Costa',
      setor: 'Financeiro',
      categoria: 'Rede e VPN',
      prioridade: 'alta',
      status: 'aberto',
      abertoHa: 1.2,
      descricao: 'Depois da atualização automática de ontem, o notebook não encontra mais a rede interna. A rede de convidados aparece, mas a corporativa pede a senha e recusa mesmo com os dados corretos.',
      comentarios: [
        { autor: 'Marina Costa', texto: 'Preciso emitir os pagamentos até as 15h, consigo usar o cabo de rede enquanto isso?', ha: 0.8 }
      ]
    },
    {
      ref: 'TK-1047',
      titulo: 'Sistema de ponto eletrônico fora do ar',
      solicitante: 'Rafael Nunes',
      setor: 'Operações',
      categoria: 'Sistemas',
      prioridade: 'critica',
      status: 'andamento',
      abertoHa: 3.2,
      descricao: 'A tela de login do ponto eletrônico retorna erro 502 para todos os supervisores. Os colaboradores não conseguem registrar a entrada no turno da manhã.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Chamado escalado para infraestrutura. Estamos verificando o serviço de autenticação.', ha: 2.4 },
        { autor: 'Rafael Nunes', texto: 'Consegui liberar a entrada manual para o turno, mas o painel segue instável.', ha: 1.1 }
      ]
    },
    {
      ref: 'TK-1046',
      titulo: 'Acesso ao SharePoint negado para nova analista',
      solicitante: 'Camila Duarte',
      setor: 'Recursos Humanos',
      categoria: 'Acesso e senha',
      prioridade: 'media',
      status: 'aberto',
      abertoHa: 4,
      descricao: 'A nova analista de recrutamento recebeu o login, mas não consegue abrir a pasta de vagas no SharePoint. A mensagem exibida é “Acesso negado”.',
      comentarios: []
    },
    {
      ref: 'TK-1045',
      titulo: 'Impressora do 2º andar com atolamento constante',
      solicitante: 'Bruno Lima',
      setor: 'Administrativo',
      categoria: 'Impressoras',
      prioridade: 'baixa',
      status: 'aguardando',
      abertoHa: 20,
      descricao: 'A impressora multifuncional do 2º andar está atolando o papel a cada três ou quatro páginas. Já abrimos a tampa e retiramos os pedaços, mas o erro volta.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Abertura de chamado no fornecedor solicitada. Previsão de visita técnica para amanhã.', ha: 6 }
      ]
    },
    {
      ref: 'TK-1044',
      titulo: 'E-mails com anexos não chegam no Outlook',
      solicitante: 'Patrícia Alves',
      setor: 'Comercial',
      categoria: 'E-mail',
      prioridade: 'alta',
      status: 'andamento',
      abertoHa: 7.5,
      descricao: 'Os e-mails sem anexo chegam normalmente, mas propostas com PDF acima de 2 MB ficam presas na caixa de saída. O cliente já reclamou de duas propostas não recebidas.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Estou verificando o limite de tamanho no servidor de e-mail e testando o envio por outro cliente.', ha: 1.5 }
      ]
    },
    {
      ref: 'TK-1043',
      titulo: 'Erro ao emitir nota fiscal no ERP',
      solicitante: 'Diego Martins',
      setor: 'Financeiro',
      categoria: 'Sistemas',
      prioridade: 'critica',
      status: 'resolvido',
      abertoHa: 27,
      resolvidoHa: 23.5,
      descricao: 'Ao confirmar a emissão da nota fiscal, o ERP exibe “falha ao comunicar com a SEFAZ”. O faturamento ficou parado por cerca de uma hora.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Certificado digital da empresa estava expirado no servidor. Renovado e serviço reiniciado.', ha: 23.6 },
        { autor: 'Diego Martins', texto: 'Notas emitidas normalmente. Obrigado pela rapidez!', ha: 23.2 }
      ]
    },
    {
      ref: 'TK-1042',
      titulo: 'VPN desconecta a cada 15 minutos',
      solicitante: 'Juliana Prado',
      setor: 'Comercial',
      categoria: 'Rede e VPN',
      prioridade: 'media',
      status: 'resolvido',
      abertoHa: 32,
      resolvidoHa: 28,
      descricao: 'A conexão VPN cai sozinha a cada 15 minutos quando estou em home office, derrubando as chamadas de vídeo.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Ajustado o perfil de energia do adaptador de rede e atualizado o cliente de VPN.', ha: 28.2 }
      ]
    },
    {
      ref: 'TK-1041',
      titulo: 'Redefinição de senha do e-mail corporativo',
      solicitante: 'Lucas Rocha',
      setor: 'Logística',
      categoria: 'Acesso e senha',
      prioridade: 'baixa',
      status: 'resolvido',
      abertoHa: 50,
      resolvidoHa: 47,
      descricao: 'Usuário esqueceu a senha do e-mail corporativo após o período de férias e precisa redefinir para acessar o celular.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Identidade confirmada por telefone e senha temporária enviada ao gestor.', ha: 47 }
      ]
    },
    {
      ref: 'TK-1040',
      titulo: 'Monitor secundário piscando na estação 12',
      solicitante: 'Ana Beatriz',
      setor: 'Design',
      categoria: 'Hardware',
      prioridade: 'media',
      status: 'aberto',
      abertoHa: 30,
      descricao: 'O monitor conectado pela docking station pisca em intervalos irregulares. Já troquei a porta HDMI e o problema continua.',
      comentarios: []
    },
    {
      ref: 'TK-1039',
      titulo: 'Licença do Adobe Acrobat expirada',
      solicitante: 'Felipe Ramos',
      setor: 'Jurídico',
      categoria: 'Software',
      prioridade: 'baixa',
      status: 'andamento',
      abertoHa: 12,
      descricao: 'Ao abrir contratos em PDF, o Acrobat pede ativação e bloqueia a edição. Preciso assinar dois documentos ainda hoje.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Licença solicitada ao fornecedor; aguardando o novo código de ativação.', ha: 5 }
      ]
    },
    {
      ref: 'TK-1038',
      titulo: 'Wi-Fi da sala de reuniões instável',
      solicitante: 'Sofia Mendes',
      setor: 'Diretoria',
      categoria: 'Rede e VPN',
      prioridade: 'alta',
      status: 'resolvido',
      abertoHa: 73,
      resolvidoHa: 70,
      descricao: 'Durante as apresentações a conexão cai por alguns segundos, interrompendo chamadas e o compartilhamento de tela.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Access point reiniciado e canal de 5 GHz alterado para reduzir interferência.', ha: 70 }
      ]
    },
    {
      ref: 'TK-1037',
      titulo: 'Troca de teclado com teclas travando',
      solicitante: 'Pedro Henrique',
      setor: 'Atendimento',
      categoria: 'Hardware',
      prioridade: 'baixa',
      status: 'aberto',
      abertoHa: 6,
      descricao: 'Algumas teclas do teclado da estação 07 estão travando, principalmente as vogais. Já testei em outra porta USB.',
      comentarios: []
    },
    {
      ref: 'TK-1036',
      titulo: 'Caixa de e-mail lotada e sem receber mensagens',
      solicitante: 'Renata Souza',
      setor: 'Comercial',
      categoria: 'E-mail',
      prioridade: 'media',
      status: 'resolvido',
      abertoHa: 106,
      resolvidoHa: 102,
      descricao: 'A caixa de entrada parou de receber mensagens e o Outlook mostra o aviso de limite de armazenamento excedido.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Arquivados os anexos antigos e ampliada a cota da caixa para 50 GB.', ha: 102 }
      ]
    },
    {
      ref: 'TK-1035',
      titulo: 'Notebook lento ao abrir planilhas grandes',
      solicitante: 'Thiago Almeida',
      setor: 'Operações',
      categoria: 'Hardware',
      prioridade: 'media',
      status: 'resolvido',
      abertoHa: 120,
      resolvidoHa: 115,
      descricao: 'As planilhas de controle de estoque levam mais de dois minutos para abrir e o notebook trava durante o uso.',
      comentarios: [
        { autor: 'Isac Santos', texto: 'Upgrade de memória de 8 GB para 16 GB aprovado e instalado.', ha: 115 }
      ]
    }
  ]
};
