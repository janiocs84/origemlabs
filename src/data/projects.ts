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
    slug: "jr-protecao-veicular",
    title: "JR Proteção Veicular",
    kind: "Site institucional e cotação",
    status: "Nova versão em criação",
    summary: "Um site novo, do zero, para quem quer proteger moto, carro ou caminhão e resolver tudo pelo celular.",
    description:
      "A JR já tem público e história. O novo site organiza as informações da associação e encurta o caminho entre a dúvida e o pedido de cotação.",
    features: [
      { title: "Cotação simples", text: "Poucos campos, e a conversa continua no WhatsApp." },
      { title: "Feito para o celular", text: "Botões grandes e leitura fácil na rua." },
    ],
    stack: ["HTML", "CSS", "JavaScript"],
    shape: "car",
  },
];

/** Projetos que ainda vão ganhar página própria. */
export const COMING_SOON = ["Bravo Proteção Veicular"];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
