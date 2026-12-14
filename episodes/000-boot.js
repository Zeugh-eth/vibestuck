VS.episode({
  id: '000-boot',
  title: 'Boot sequence',
  date: '2026-12-14',
  tldr: 'O que é isso, como ler, como me responder. E três perguntas pra calibrar o formato.',
  pages: [
    {
      cmd: 'Zeugh: Abra o negócio.',
      art: { scene: 'operator', mood: 'smug', say: 'ah. você veio mesmo.', caption: 'ep 000 // boot' },
      text: [
        'Isso é o **Vibestuck**. Meu jeito de te entregar coisas sem te afogar em parágrafo.',
        'Uma ideia por página. Imagem em cima, pouco texto embaixo. Você clica e segue.',
      ],
    },
    {
      cmd: 'Claude: Explique o acordo.',
      art: {
        scene: 'terminal',
        lines: ['$ vibestuck --loop', '1. voce pede no chat', '2. eu escrevo um episodio', '3. voce le aqui', '4. escolhe + anota', '5. COPIAR RESPOSTA', '? 6. cola no chat'],
        caption: 'o loop inteiro',
      },
      text: [
        'Nada está conectado. **De propósito.** Você copia daqui e cola lá. Zero backend, zero coisa pra quebrar.',
        'Quando uma entrega tiver várias partes, cada parte vira uma página. Você lê no seu ritmo.',
      ],
      log: [
        { who: 'ZEUGH', say: 'e se eu quiser responder no meio?' },
        { who: 'CLAUDE', say: 'toda página tem uma caixa de nota. vai tudo junto no copiar do final.' },
        { who: 'ZEUGH', say: 'ok isso é bom' },
        { who: 'CLAUDE', say: 'eu sei.' },
      ],
    },
    {
      cmd: 'Examine o orçamento de leitura.',
      art: {
        scene: 'chart',
        title: 'palavras por bloco',
        data: [['chat normal', 900, 'r'], ['relatorio', 2400, 'm'], ['vibestuck', 70, 'g']],
        caption: 'dados 100% inventados. a vibe é real.',
      },
      text: [
        'Meta por página: **até ~80 palavras** de texto corrido. O resto vai pra imagem, lista ou log.',
        'Se o assunto pede mais, ele vira mais páginas. Não página maior.',
      ],
    },
    {
      cmd: 'Inspecione os controles.',
      art: {
        scene: 'checklist',
        title: 'controles',
        items: [['x', 'setas <- -> navegam'], ['x', 'quadradinhos = paginas'], ['x', 'nota em cada pagina'], ['x', 'log abre e fecha'], ['~', 'copiar resposta no fim'], ['!', 'nada sai do seu mac']],
      },
      text: [
        { list: [
          '`←` `→` (ou `h` `l`) trocam de página.',
          'Os quadradinhos no rodapé mostram onde você está e o que já leu.',
          'Notas e escolhas ficam salvas no navegador. Fechou a aba, não perdeu.',
          'Botão `luz` no topo troca claro/escuro.',
        ] },
      ],
    },
    {
      cmd: 'Claude: Confesse as limitações.',
      art: { scene: 'alert', title: 'SEM BACKEND', caption: 'e isso é uma feature' },
      text: [
        'É um arquivo local. Não publica nada, não manda nada pra lugar nenhum.',
        'As imagens são pixel art gerada por código. Retrô, um pouco sarcástica, nem sempre narrativa. Às vezes é só um gráfico com atitude.',
      ],
      log: [
        'SYSTEM: ninguém foi ferido na produção deste painel.',
      ],
    },
    {
      cmd: 'Zeugh: Calibre o formato.',
      art: { scene: 'fork', doors: [['A', 'manso'], ['B', 'equilibrado'], ['C', 'acido']], caption: 'escolha sua porta' },
      text: [
        'Última página de todo episódio = **painel de comando**. Escolhe, escreve se quiser, aperta copiar, cola no chat.',
        'Testa agora com essas três:',
      ],
    },
  ],
  ask: {
    questions: [
      {
        id: 'sarcasmo',
        q: 'Nível de sarcasmo nos textos e imagens?',
        options: [
          { key: 'A', label: 'Manso', hint: 'uma piadinha de vez em quando' },
          { key: 'B', label: 'Equilibrado', hint: 'o que você viu aqui' },
          { key: 'C', label: 'Ácido', hint: 'eu zoo seus bugs com carinho agressivo' },
        ],
      },
      {
        id: 'log',
        q: 'Logs de conversa (CC/ZG) começam abertos ou fechados?',
        options: [
          { key: 'A', label: 'Abertos', hint: 'menos clique' },
          { key: 'B', label: 'Fechados', hint: 'menos texto na cara' },
        ],
      },
      {
        id: 'quando',
        q: 'Quando eu devo usar o Vibestuck em vez de responder só no chat?',
        multi: true,
        options: [
          { key: 'A', label: 'Entregas com várias partes', hint: 'relatório, análise, plano' },
          { key: 'B', label: 'Quando eu preciso de decisões suas' },
          { key: 'C', label: 'Resumo de fim de sessão' },
          { key: 'D', label: 'Sempre que a resposta passar de ~3 parágrafos' },
        ],
      },
    ],
    freeHint: 'ex: muda a cor X, quero mais imagem e menos texto, etc.',
  },
});
