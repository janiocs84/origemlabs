export type Solution = {
  id: string;
  title: string;
  description: string;
  highlight: string;
};

export const SOLUTIONS: Solution[] = [
  {
    id: "landing",
    title: "Landing Pages de alta conversão",
    description:
      "Páginas imersivas, rápidas e orientadas a conversão — do primeiro scroll ao CTA, com performance e narrativa visual impecáveis.",
    highlight: "Conversão",
  },
  {
    id: "gestao",
    title: "Plataformas de gestão",
    description:
      "Sistemas sob medida para operações, times e dados. Fluxos claros, painéis precisos e arquitetura preparada para crescer.",
    highlight: "Operação",
  },
  {
    id: "escala",
    title: "Ecossistemas de alta escala",
    description:
      "Produtos digitais que conectam usuários, serviços e integrações com resiliência, observabilidade e engenharia de ponta.",
    highlight: "Escala",
  },
  {
    id: "pdv",
    title: "Operações & PDV",
    description:
      "Soluções para o chão de loja e retaguarda: PDV, estoque, vendas e sincronização em tempo real com o restante do negócio.",
    highlight: "Retail",
  },
];

export const TECH_STACK = [
  { name: "Next.js", category: "Frontend" },
  { name: "React", category: "Frontend" },
  { name: "TypeScript", category: "Linguagem" },
  { name: "Tailwind CSS", category: "UI" },
  { name: "Framer Motion", category: "Motion" },
  { name: "Three.js", category: "3D" },
  { name: "Node.js", category: "Backend" },
  { name: "PostgreSQL", category: "Dados" },
  { name: "Prisma", category: "ORM" },
  { name: "AWS", category: "Cloud" },
  { name: "Docker", category: "Infra" },
  { name: "Vercel", category: "Deploy" },
] as const;

export const FOOTER_LINKS = {
  produto: [
    { label: "Portfólio", href: "#portfolio" },
    { label: "Soluções", href: "#solucoes" },
    { label: "Tech Stack", href: "#tech" },
    { label: "Contato", href: "#contato" },
  ],
  empresa: [
    { label: "Sobre", href: "#topo" },
    { label: "Engenharia", href: "#solucoes" },
    { label: "Carreiras", href: "#contato" },
  ],
  social: [
    { label: "LinkedIn", href: "https://linkedin.com" },
    { label: "GitHub", href: "https://github.com" },
    { label: "Instagram", href: "https://instagram.com" },
  ],
} as const;
