import type { ShapeName } from "@/experience/shapes";

export type Project = {
  slug: string;
  title: string;
  kind: string;
  status: string;
  summary: string;
  description: string;
  features: { title: string; text: string }[];
  stack: string[];
  image?: { src: string; alt: string; note: string };
  extraImage?: { src: string; alt: string };
  /** Endereço público, quando o projeto está no ar */
  url?: string;
  /** Forma que os cubos assumem neste projeto */
  shape: ShapeName;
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
    image: {
      src: "/projetos/karate-lab.webp",
      alt: "Placar de luta do Karate Lab: 5 a 3, com 47 segundos no cronômetro",
      note: "Tela real do sistema, com nomes fictícios.",
    },
    extraImage: {
      src: "/projetos/karate-lab-portal.webp",
      alt: "Página inicial do portal Karate Lab",
    },
    shape: "karate",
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
    image: {
      src: "/projetos/mutual-lab.webp",
      alt: "Ranking comercial do Mutual Lab com placar por equipe e tabela de consultores",
      note: "Tela real do sistema, com dados fictícios.",
    },
    shape: "map",
  },
  {
    slug: "vertice",
    title: "Vértice",
    kind: "Assistência 24h",
    status: "Sistema da Origem Labs",
    summary: "A central de assistência 24h da proteção veicular: do pedido de socorro até o guincho chegar, em um quadro só.",
    description:
      "Quando o carro para, a associação abre o chamado no Vértice, aciona o guincho e acompanha tudo ao vivo. O associado recebe um link e vê o guincho chegando no mapa, sem baixar aplicativo.",
    features: [
      { title: "Quadro de chamados", text: "Triagem, guincho a caminho, no local e concluído, com o tempo de cada um." },
      { title: "Guincho no mapa", text: "Posição ao vivo para a central e para quem está esperando na rua." },
      { title: "Cálculo do guincho", text: "Quilometragem dos três trechos da viagem, com a franquia já descontada." },
      { title: "Eventos e sinistros", text: "Documentos, vistoria e regulação seguem no mesmo sistema." },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Vercel"],
    image: {
      src: "/projetos/vertice.webp",
      alt: "Quadro de assistência 24h do Vértice, com chamados separados por etapa",
      note: "Tela real do sistema, com dados fictícios.",
    },
    shape: "tow",
  },
  {
    slug: "gobox",
    title: "GoBox",
    kind: "Plataforma de TV indoor",
    status: "Sistema da Origem Labs",
    summary: "Transforma a TV da padaria, da academia ou da clínica em mídia, com tudo controlado de um painel na internet.",
    description:
      "Quem tem uma rede de telas monta a programação no painel e a TV atualiza sozinha, sem pen drive. O GoBox reúne o site de vendas, o cadastro com pagamento, o painel do cliente e o player que roda na TV.",
    features: [
      { title: "Tela pareada por código", text: "A TV mostra um PIN, você digita no painel e ela entra na rede." },
      { title: "Programação à distância", text: "Vídeos e imagens trocados de qualquer lugar, em tempo real." },
      { title: "Letreiro e notícias", text: "Recados e manchetes passando junto com os anúncios." },
      { title: "Assinatura integrada", text: "Cadastro, cobrança por tela e gestão dos clientes no mesmo sistema." },
    ],
    stack: ["JavaScript", "Next.js", "Supabase", "Asaas"],
    image: {
      src: "/projetos/gobox.webp",
      alt: "Página inicial do GoBox, com uma pessoa diante de uma TV vertical em um fundo laranja",
      note: "Página inicial do GoBox.",
    },
    url: "https://gobox.origemlabs.com",
    shape: "tv",
  },
  {
    slug: "jr-protecao-veicular",
    title: "JR Proteção Veicular",
    kind: "Site institucional e cotação",
    status: "Site da Origem Labs",
    summary:
      "O site da JR refeito do zero: um carro em 3D gira conforme você rola a página e mostra o que cada proteção cobre.",
    description:
      "A JR atende o Nordeste inteiro e precisava de um site à altura. Cada proteção virou uma cena com o carro, e o caminho até a cotação ficou curto.",
    features: [
      { title: "Carro em 3D", text: "A rolagem gira o carro e aponta a parte protegida em cada cena." },
      { title: "Cotação no WhatsApp", text: "Poucos campos, e a mensagem já chega pronta para o atendente." },
      { title: "Suporte 24h à mão", text: "O telefone de emergência aparece grande, para quem está na estrada." },
      { title: "Feito para o celular", text: "Botões grandes e leitura fácil na rua." },
    ],
    stack: ["HTML", "CSS", "JavaScript"],
    image: {
      src: "/projetos/jr-protecao-veicular.webp",
      alt: "Página inicial da JR Proteção Veicular, com um SUV azul e a frase: Você dirige. A JR protege.",
      note: "Carro em 3D baseado em “Byd Song Plus”, de MattDoesBlender, CC BY 4.0, com alterações.",
    },
    extraImage: {
      src: "/projetos/jr-protecao-veicular-suporte.webp",
      alt: "Seção de suporte 24 horas do site da JR, em azul-escuro, com o telefone de emergência",
    },
    url: "https://jrprotecaoveicular.com.br",
    shape: "car",
  },
];

/** Projetos que ainda vão ganhar página própria. */
export const COMING_SOON = ["Bravo Proteção Veicular"];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
