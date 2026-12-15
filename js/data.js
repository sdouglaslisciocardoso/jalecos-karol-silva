/* =========================================================================
   Jalecos Karol Silva — Catálogo DEMONSTRATIVO
   -------------------------------------------------------------------------
   ATENÇÃO: preços, tamanhos, tecidos, prazos e características abaixo são
   DADOS DEMONSTRATIVOS. Eles devem ser substituídos pelas informações
   oficiais da proprietária antes de qualquer venda real.
   Fotos reais: coloque arquivos em assets/fotos/<id-do-produto>-1.jpg
   (e -2.jpg) que o site passa a usá-los automaticamente.
   ========================================================================= */

window.KS = window.KS || {};

KS.DEMO = true;

KS.categories = [
  { id: 'brancos', name: 'Brancos', desc: 'O clássico da moda branca, com acabamento impecável.' },
  { id: 'coloridos', name: 'Coloridos', desc: 'Tons suaves para quem quer sair do óbvio.' },
  { id: 'estampados', name: 'Estampados', desc: 'Leveza e personalidade, ideais para pediatria.' },
  { id: 'scrubs', name: 'Pijamas cirúrgicos', desc: 'Conforto para plantões e rotinas intensas.' },
  { id: 'femininos', name: 'Femininos', desc: 'Modelagens acinturadas e detalhes delicados.' },
  { id: 'masculinos', name: 'Masculinos', desc: 'Cortes retos, sóbrios e elegantes.' },
  { id: 'personalizados', name: 'Personalizados', desc: 'Bordado e gola do seu jeito.' },
];

KS.sizes = ['PP', 'P', 'M', 'G', 'GG', 'EXG'];

/* Tecido e prazos: rótulos demonstrativos até confirmação oficial. */
KS.fabricDemo = 'Gabardine com elastano (demonstrativo — a confirmar)';

KS.products = [
  {
    id: 'aurora', name: 'Jaleco Aurora', tagline: 'Gola padre e botões dourados',
    cats: ['brancos', 'femininos', 'personalizados'], price: 289.9, featured: true, badge: 'Mais desejado',
    colors: [{ n: 'Branco', h: '#ffffff' }, { n: 'Off-white', h: '#f6f1ea' }],
    flat: { collar: 'padre', sleeve: 'longa', length: 'longo', buttons: 'dourado', cinched: true },
    desc: 'Modelagem acinturada com gola padre, fechamento por botões dourados e bolsos embutidos. Um clássico que valoriza a silhueta com sobriedade.',
    features: ['Modelagem acinturada', 'Gola padre', 'Botões dourados', 'Dois bolsos frontais', 'Pala com botões nas costas'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 7 a 10 dias úteis (demonstrativo)',
  },
  {
    id: 'renda', name: 'Jaleco Renda Valentina', tagline: 'Mangas em renda',
    cats: ['brancos', 'femininos', 'personalizados'], price: 349.9, featured: true, badge: 'Assinatura',
    colors: [{ n: 'Branco', h: '#ffffff' }],
    flat: { collar: 'xale', sleeve: 'longa', length: 'longo', lace: true, buttons: 'perola', cinched: true },
    desc: 'Gola xale com mangas em renda delicada: o encontro entre o profissional e o feminino. Para quem quer ser lembrada pelos detalhes.',
    features: ['Mangas em renda', 'Gola xale', 'Botões perolados', 'Acinturado', 'Bolsos frontais'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 10 a 12 dias úteis (demonstrativo)',
  },
  {
    id: 'tulipa', name: 'Jaleco Tulipa', tagline: 'Manga pétala e zíper invisível',
    cats: ['brancos', 'femininos'], price: 299.9, featured: true, badge: 'Novo',
    colors: [{ n: 'Branco', h: '#ffffff' }],
    flat: { collar: 'padre', sleeve: 'petala', length: 'medio', closure: 'ziper', cinched: true },
    desc: 'Comprimento midi, manga pétala e fechamento por zíper frontal. Moderno, leve e muito fácil de vestir.',
    features: ['Manga pétala', 'Zíper frontal', 'Comprimento midi', 'Bolsos embutidos'],
    stock: 'Pronta entrega (demonstrativo)', leadTime: 'Envio em até 2 dias úteis (demonstrativo)',
  },
  {
    id: 'helena', name: 'Jaleco Helena', tagline: 'Gola xale e abotoamento duplo',
    cats: ['brancos', 'femininos', 'personalizados'], price: 319.9, featured: true,
    colors: [{ n: 'Off-white', h: '#f6f1ea' }, { n: 'Branco', h: '#ffffff' }],
    flat: { collar: 'xale', sleeve: 'longa', length: 'longo', buttons: 'dourado', double: true, cinched: true },
    desc: 'Abotoamento duplo com botões dourados e gola xale ampla. Uma peça de presença, com caimento de alfaiataria.',
    features: ['Abotoamento duplo', 'Gola xale', 'Botões dourados', 'Punho com botão'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 7 a 10 dias úteis (demonstrativo)',
  },
  {
    id: 'rose', name: 'Jaleco Rosé Clara', tagline: 'Colorido com mangas em renda',
    cats: ['coloridos', 'femininos', 'personalizados'], price: 359.9, featured: true, badge: 'Coloridos',
    colors: [{ n: 'Rosé', h: '#e7c3bb' }, { n: 'Nude', h: '#e9d5c4' }],
    flat: { collar: 'padre', sleeve: 'longa', length: 'longo', lace: true, buttons: 'dourado', cinched: true },
    desc: 'Rosé suave com mangas em renda e gola padre. Feminilidade e autoridade na mesma medida.',
    features: ['Cor rosé', 'Mangas em renda', 'Gola padre', 'Botões dourados'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 10 a 12 dias úteis (demonstrativo)',
  },
  {
    id: 'marinho', name: 'Jaleco Marinho Isadora', tagline: 'Sem mangas, gola padre',
    cats: ['coloridos', 'femininos'], price: 279.9,
    colors: [{ n: 'Azul-marinho', h: '#283550' }, { n: 'Verde esmeralda', h: '#1f5a4c' }],
    flat: { collar: 'padre', sleeve: 'sem', length: 'medio', buttons: 'dourado', cinched: true },
    desc: 'Corte sem mangas, ideal para usar sobre blusas. Profundidade de cor com detalhes dourados.',
    features: ['Sem mangas', 'Gola padre', 'Botões dourados', 'Comprimento midi'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 7 a 10 dias úteis (demonstrativo)',
  },
  {
    id: 'esmeralda', name: 'Jaleco Esmeralda', tagline: 'Verde profundo com renda',
    cats: ['coloridos', 'femininos'], price: 369.9, featured: true,
    colors: [{ n: 'Verde esmeralda', h: '#1f5a4c' }, { n: 'Azul-marinho', h: '#283550' }],
    flat: { collar: 'padre', sleeve: 'longa', length: 'longo', lace: true, buttons: 'dourado', cinched: true },
    desc: 'Verde esmeralda com mangas rendadas: sofisticado para consultórios que fogem do convencional.',
    features: ['Cor esmeralda', 'Mangas em renda', 'Botões dourados', 'Acinturado'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 10 a 12 dias úteis (demonstrativo)',
  },
  {
    id: 'flora', name: 'Jaleco Flora', tagline: 'Gola com bordado floral',
    cats: ['brancos', 'femininos', 'personalizados'], price: 339.9, badge: 'Bordado',
    colors: [{ n: 'Branco', h: '#ffffff' }],
    flat: { collar: 'classica', sleeve: 'sem', length: 'medio', buttons: 'perola', floral: true, cinched: true },
    desc: 'Gola clássica bordada com pequenas flores coloridas. Cada bordado é feito sob encomenda e pode ser adaptado às suas cores.',
    features: ['Bordado floral na gola', 'Sem mangas', 'Botões perolados', 'Cores do bordado personalizáveis'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 12 a 15 dias úteis (demonstrativo)',
  },
  {
    id: 'scrub-rose', name: 'Pijama Cirúrgico Rosé', tagline: 'Conjunto gola V',
    cats: ['scrubs', 'coloridos', 'femininos'], price: 249.9, featured: true,
    colors: [{ n: 'Rosé antigo', h: '#c99595' }, { n: 'Nude', h: '#dcc5b2' }, { n: 'Cinza', h: '#a7a19c' }, { n: 'Turquesa', h: '#3aa3c3' }],
    flat: { collar: 'v', sleeve: 'curta', length: 'curto' },
    desc: 'Blusa gola V e calça com elástico, pensados para longos plantões. Leve, macio e fácil de cuidar.',
    features: ['Blusa gola V', 'Calça com elástico', 'Bolsos funcionais', 'Conjunto (blusa + calça)'],
    stock: 'Pronta entrega (demonstrativo)', leadTime: 'Envio em até 2 dias úteis (demonstrativo)',
  },
  {
    id: 'scrub-nude', name: 'Pijama Cirúrgico Gola Padre', tagline: 'Conjunto com zíper',
    cats: ['scrubs', 'coloridos', 'femininos'], price: 269.9,
    colors: [{ n: 'Rosé antigo', h: '#c99595' }, { n: 'Nude', h: '#dcc5b2' }, { n: 'Azul-marinho', h: '#283550' }],
    flat: { collar: 'padre', sleeve: 'curta', length: 'curto', closure: 'ziper' },
    desc: 'Versão mais elegante do pijama cirúrgico: gola padre e zíper frontal, com calça de cós confortável.',
    features: ['Gola padre', 'Zíper frontal', 'Manga curta', 'Conjunto (blusa + calça)'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 7 a 10 dias úteis (demonstrativo)',
  },
  {
    id: 'classico-m', name: 'Jaleco Masculino Clássico', tagline: 'Gola esporte, corte reto',
    cats: ['brancos', 'masculinos', 'personalizados'], price: 269.9,
    colors: [{ n: 'Branco', h: '#ffffff' }, { n: 'Azul-marinho', h: '#283550' }],
    flat: { collar: 'classica', sleeve: 'longa', length: 'longo', buttons: 'tecido' },
    desc: 'Corte reto com gola clássica, bolso no peito e botões discretos. Sobriedade para o dia a dia.',
    features: ['Corte reto', 'Gola clássica', 'Bolso no peito', 'Botões discretos'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 7 a 10 dias úteis (demonstrativo)',
  },
  {
    id: 'docinho', name: 'Jaleco Estampado Docinho', tagline: 'Estampa de corações',
    cats: ['estampados', 'femininos'], price: 299.9, badge: 'Pediatria',
    colors: [{ n: 'Corações rosa', h: '#fbe9ef' }, { n: 'Poá azul', h: '#e6eef8' }],
    flat: { collar: 'bebe', sleeve: 'longa', length: 'medio', pattern: 'coracoes', buttons: 'perola', cinched: true },
    desc: 'Estampa delicada que acolhe os pequenos pacientes. Gola bebê e botões perolados.',
    features: ['Tecido estampado', 'Gola bebê', 'Botões perolados', 'Comprimento midi'],
    stock: 'Sob encomenda', leadTime: 'Produção estimada em 10 a 12 dias úteis (demonstrativo)',
  },
];

/* ------------------------------------------------------------------ Golas
   Opções de gola padrão. A administração pode cadastrar outras no painel
   (#/admin); essas ficam salvas neste navegador durante a demonstração. */
KS.defaultCollars = [
  { id: 'padre', name: 'Gola padre', desc: 'Faixa em pé ao redor do pescoço. Elegante e moderna.', price: 0, shape: 'padre' },
  { id: 'xale', name: 'Gola xale', desc: 'Lapela contínua e arredondada. Feminina e sofisticada.', price: 0, shape: 'xale' },
  { id: 'classica', name: 'Gola clássica', desc: 'Gola com lapela tradicional de jaleco.', price: 0, shape: 'classica' },
  { id: 'esporte', name: 'Gola esporte', desc: 'Gola de camisa com pontas. Versátil.', price: 0, shape: 'esporte' },
  { id: 'bebe', name: 'Gola bebê', desc: 'Gola arredondada e delicada.', price: 15, shape: 'bebe' },
  { id: 'v', name: 'Decote V', desc: 'Sem gola, com decote em V. Comum em pijamas cirúrgicos.', price: 0, shape: 'v' },
];

KS.collarShapes = [
  { id: 'padre', name: 'Padre' }, { id: 'xale', name: 'Xale' }, { id: 'classica', name: 'Clássica' },
  { id: 'esporte', name: 'Esporte' }, { id: 'bebe', name: 'Bebê' }, { id: 'v', name: 'Decote V' },
];

/* -------------------------------------------------------------- Bordado */
KS.embroidery = {
  /* Valores adicionais DEMONSTRATIVOS */
  prices: { text: 25, secondLine: 10, logo: 45, floral: 30 },
  fonts: [
    { id: 'script', name: 'Manuscrita', css: "'Great Vibes', cursive", sample: 'Dra. Karol' },
    { id: 'serif', name: 'Clássica', css: "'Cormorant Garamond', serif", sample: 'Dra. Karol' },
    { id: 'sans', name: 'Moderna', css: "'Jost', sans-serif", sample: 'DRA. KAROL', upper: true },
  ],
  threads: [
    { id: 'dourado', name: 'Dourado', hex: '#b8925a' },
    { id: 'rose', name: 'Rosé', hex: '#c98f86' },
    { id: 'preto', name: 'Preto', hex: '#2b2523' },
    { id: 'marinho', name: 'Marinho', hex: '#283550' },
    { id: 'prata', name: 'Prata', hex: '#9a9a9e' },
    { id: 'verde', name: 'Verde', hex: '#2f6b5a' },
    { id: 'branco', name: 'Branco', hex: '#ffffff' },
  ],
  positions: [
    { id: 'peito_esq', name: 'Peito esquerdo', hint: 'Posição mais tradicional' },
    { id: 'peito_dir', name: 'Peito direito', hint: '' },
    { id: 'manga', name: 'Manga', hint: 'Indisponível em modelos sem manga' },
    { id: 'costas', name: 'Costas', hint: 'Bordado maior, nas costas' },
  ],
  models: [
    { id: 'nenhum', name: 'Somente texto' },
    { id: 'estetoscopio', name: 'Estetoscópio' },
    { id: 'dente', name: 'Odontologia' },
    { id: 'folha', name: 'Ramo delicado' },
    { id: 'coracao', name: 'Coração' },
    { id: 'caduceu', name: 'Caduceu' },
  ],
  maxChars: 28,
  maxChars2: 32,
};

KS.coupons = {
  BEMVINDA10: { type: 'pct', value: 10, label: '10% de desconto (cupom demonstrativo)' },
  KAROL20: { type: 'fixed', value: 20, label: 'R$ 20 de desconto (cupom demonstrativo)', min: 200 },
};

KS.shipping = {
  freeAbove: 599, // demonstrativo
};

KS.faq = [
  { q: 'Todos os bordados podem ser personalizados?', a: 'Sim. Você escolhe o nome, a fonte, a cor da linha, a posição e pode até enviar seu logotipo. Nossa equipe confere cada pedido antes da produção.' },
  { q: 'Posso escolher a gola do meu jaleco?', a: 'Sim. As golas também são personalizáveis. No configurador você vê cada opção e como ela fica na peça antes de confirmar.' },
  { q: 'Vocês enviam para todo o Brasil?', a: 'Sim, enviamos para todo o Brasil. O valor e o prazo do frete aparecem no carrinho a partir do seu CEP.' },
  { q: 'Quais formas de pagamento são aceitas?', a: 'PIX e cartão de crédito. O pagamento é processado em ambiente seguro do gateway de pagamento: os dados do cartão nunca ficam armazenados na loja.' },
  { q: 'Qual o prazo de produção?', a: 'Depende do modelo e da personalização. O prazo estimado aparece na página de cada produto. (Prazos exibidos nesta demonstração são ilustrativos.)' },
  { q: 'Como funciona a troca de peças personalizadas?', a: 'Peças com bordado ou gola sob medida são produzidas exclusivamente para você. Antes de confirmar, você revisa tudo em um resumo. Defeitos de fabricação são sempre cobertos. Consulte a Política de Trocas.' },
  { q: 'Como descubro meu tamanho?', a: 'Cada produto traz uma tabela de medidas. Em caso de dúvida, fale com a gente pelo WhatsApp ou Instagram antes de finalizar.' },
];

/* Fotos reais (opcional). Coloque os arquivos em assets/fotos/ e liste aqui.
   Ex.: KS.photos = { hero: 'hero.jpg', aurora: ['aurora-1.jpg', 'aurora-2.jpg'] }
   Enquanto não houver fotos, o site usa os croquis ilustrativos. */
KS.photos = {};

KS.instagram ='https://www.instagram.com/jalecos.karolsilva/';
KS.handle = '@jalecos.karolsilva';
