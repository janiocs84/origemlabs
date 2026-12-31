export type Project = {
  slug: string;
  title: string;
  kind: string;
  status: string;
  summary: string;
  description: string;
  features: { title: string; text: string }[];
  stack: string[];
  image: string;
  imageAlt: string;
  imageNote?: string;
  extraImage?: { src: string; alt: string };
  /** Cores do bloco e do frasco de cada projeto */
  colors: { field: string; text: string; glass: string; liquid: string };
};

export const PROJECTS: Project[] = [
  {
    slug: "karate-lab",
    title: "Karate Lab",
    kind: "Plataforma para competições",
    status: "Sistema da Origem Labs",
    summary:
      "O campeonato de karatê inteiro em um sistema: inscrição, chaves, placar no telão, súmula e ranking do ano.",
    description:
      "Federações, escolas e mesas de arbitragem usam a mesma plataforma, cada uma com o seu acesso. O placar foi feito para ginásio: funciona sem internet e envia os resultados quando a conexão volta.",
    features: [
      { title: "Placar no telão", text: "Pontos, tempo, faltas e senshu em letras que a arquibancada lê." },
      { title: "Funciona sem internet", text: "A mesa continua pontuando e sincroniza depois." },
      { title: "Súmula auditável", text: "Cada ponto fica registrado e pode ser conferido." },
      { title: "Ranking anual", text: "Resultados de atletas e escolas somados ao longo do ano." },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "PWA offline"],
    image: "/projetos/karate-lab.webp",
    imageAlt: "Placar de luta do Karate Lab: 5 a 3, com 47 segundos no cronômetro",
    imageNote: "Tela real do sistema, com nomes fictícios.",
    extraImage: {
      src: "/projetos/karate-lab-portal.webp",
      alt: "Página inicial do portal Karate Lab",
    },
    colors: { field: "#121316", text: "#ffffff", glass: "#ffffff", liquid: "#e60000" },
  },
  {
    slug: "mutual-lab",
    title: "Mutual Lab",
    kind: "Gestão comercial com mapa",
    status: "Sistema da Origem Labs",
    summary:
      "Mostra à associação de proteção veicular onde ela vende, quem vende e para onde crescer.",
    description:
      "O Mutual Lab lê os dados do sistema que a associação já usa e transforma em decisões: visão executiva, mapa por município, ranking de consultores, diretrizes e comissões.",
    features: [
      { title: "Mapa estratégico", text: "Vendas e frota por município, para planejar a próxima visita." },
      { title: "Ranking comercial", text: "Comparação justa entre meses, equipes e consultores, com modo TV." },
      { title: "Comissões", text: "Cálculo e liberação da folha dos consultores." },
      { title: "Portal do consultor", text: "Cada consultor acompanha os próprios números no celular." },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Vercel"],
    image: "/projetos/mutual-lab.webp",
    imageAlt: "Ranking comercial do Mutual Lab com placar por equipe e tabela de consultores",
    imageNote: "Tela real do sistema, com dados fictícios.",
    colors: { field: "#5054a1", text: "#ffffff", glass: "#ffffff", liquid: "#c9ccf5" },
  },
  {
    slug: "jr-protecao-veicular",
    title: "JR Proteção Veicular",
    kind: "Site institucional e cotação",
    status: "Nova versão em criação",
    summary:
      "O novo site da JR coloca a cotação na primeira tela e entrega o pedido pronto no WhatsApp.",
    description:
      "A marca, as cores e as fotos da JR continuam. O que muda é o caminho: quem chega escolhe moto, carro ou caminhão, preenche poucos campos e já fala com a equipe.",
    features: [
      { title: "Cotação no topo", text: "O formulário aparece antes de qualquer rolagem." },
      { title: "Mensagem pronta", text: "O WhatsApp abre com os dados do veículo preenchidos." },
      { title: "Feito para o celular", text: "Botões grandes e leitura fácil na rua." },
    ],
    stack: ["HTML", "CSS", "JavaScript"],
    image: "/projetos/jr-protecao-veicular.webp",
    imageAlt: "Novo site da JR Proteção Veicular com formulário de cotação na primeira tela",
    imageNote: "Prévia do novo site, ainda não publicada.",
    colors: { field: "#fbdf4b", text: "#020a5c", glass: "#020a80", liquid: "#020a80" },
  },
  {
    slug: "bravo-protecao-veicular",
    title: "Bravo Proteção Veicular",
    kind: "Marca digital e site",
    status: "Em criação",
    summary:
      "Um site do zero para a Bravo, com simulador de rateio e um caminho simples para pedir cotação.",
    description:
      "A Bravo começa na internet com linguagem própria: explica como o associativismo funciona, simula o rateio e orienta quem teve um problema na estrada.",
    features: [
      { title: "Simulador de rateio", text: "Mostra na prática como o custo é dividido." },
      { title: "Guia de ocorrência", text: "O que fazer, passo a passo, depois de um imprevisto." },
      { title: "Pedido de cotação", text: "Monta a mensagem para a equipe em poucos toques." },
    ],
    stack: ["HTML", "CSS", "JavaScript"],
    image: "/projetos/bravo-protecao-veicular.webp",
    imageAlt: "Prévia do site da Bravo com caminhão, carro e moto em uma estrada ao pôr do sol",
    imageNote: "Prévia do site, com marca provisória.",
    colors: { field: "#d41428", text: "#ffffff", glass: "#ffffff", liquid: "#ffd3c9" },
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
