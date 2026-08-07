export type ProjectSize = "sm" | "md" | "lg" | "wide";
export type ProjectLane = "high" | "mid" | "low";

export type Project = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  stack: string[];
  year: string;
  /** Placeholder / final image path — replace when assets are ready */
  image: string;
  imageAlt: string;
  size: ProjectSize;
  /** Vertical lane inside the cards stage (keeps title clear) */
  lane: ProjectLane;
  /** Accent used by CSS placeholder art */
  accent: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "site-filadelfia",
    title: "Site Filadélfia",
    category: "Website institucional",
    summary:
      "Presença digital imersiva para uma marca que precisava de autoridade e conversão.",
    description:
      "Desenvolvemos um website institucional de alta performance com narrativa visual forte, SEO técnico e fluxos de contato otimizados. A arquitetura prioriza velocidade, acessibilidade e expansão futura de conteúdo.",
    stack: ["Next.js", "Tailwind CSS", "Framer Motion"],
    year: "2025",
    image: "/projects/filadelfia.svg",
    imageAlt: "Preview do projeto Site Filadélfia",
    size: "md",
    lane: "low",
    accent: "#76B900",
  },
  {
    slug: "pdv-lanchonete",
    title: "PDV Lanchonete",
    category: "Operações & PDV",
    summary:
      "Ponto de venda ágil para operação de balcão, com sincronização em tempo real.",
    description:
      "Sistema de PDV pensado para o ritmo do chão de loja: pedidos rápidos, controle de estoque, fechamento de caixa e relatórios claros para a gestão.",
    stack: ["React", "Node.js", "PostgreSQL"],
    year: "2025",
    image: "/projects/pdv-lanchonete.svg",
    imageAlt: "Preview do projeto PDV Lanchonete",
    size: "md",
    lane: "high",
    accent: "#9AD12A",
  },
  {
    slug: "landing-page-alpha",
    title: "Landing Page Alpha",
    category: "Landing Page",
    summary:
      "Página de alta conversão com storytelling visual e CTAs precisos.",
    description:
      "Landing page focada em captura e conversão, com hierarquia tipográfica clara, prova social e performance acima da média em dispositivos móveis.",
    stack: ["Next.js", "Tailwind CSS", "Vercel"],
    year: "2024",
    image: "/projects/landing-alpha.svg",
    imageAlt: "Preview do projeto Landing Page Alpha",
    size: "wide",
    lane: "low",
    accent: "#5C9200",
  },
  {
    slug: "sistema-gestao-beta",
    title: "Sistema de Gestão Beta",
    category: "Plataforma",
    summary:
      "Painel operacional completo para times que precisam de visibilidade e controle.",
    description:
      "Plataforma de gestão com módulos de usuários, permissões, dashboards e automações. Construída para escalar com segurança e clareza de dados.",
    stack: ["TypeScript", "Next.js", "Prisma", "PostgreSQL"],
    year: "2025",
    image: "/projects/gestao-beta.svg",
    imageAlt: "Preview do projeto Sistema de Gestão Beta",
    size: "lg",
    lane: "high",
    accent: "#76B900",
  },
  {
    slug: "app-mobile-gamma",
    title: "App Mobile Gamma",
    category: "Aplicativo",
    summary:
      "Experiência mobile nativa-like para engajamento contínuo dos usuários.",
    description:
      "Aplicativo com fluxos fluidos, offline-first parcial e design system consistente. Foco em usabilidade, retenção e integração com APIs existentes.",
    stack: ["React Native", "TypeScript", "Node.js"],
    year: "2024",
    image: "/projects/app-gamma.svg",
    imageAlt: "Preview do projeto App Mobile Gamma",
    size: "sm",
    lane: "mid",
    accent: "#A8E014",
  },
  {
    slug: "ecommerce-delta",
    title: "E-commerce Delta",
    category: "E-commerce",
    summary:
      "Loja digital completa, do catálogo ao checkout, preparada para escala.",
    description:
      "E-commerce com catálogo dinâmico, checkout otimizado, painel administrativo e integrações de pagamento e logística — performance e conversão no centro.",
    stack: ["Next.js", "Stripe", "PostgreSQL", "AWS"],
    year: "2025",
    image: "/projects/ecommerce-delta.svg",
    imageAlt: "Preview do projeto E-commerce Delta",
    size: "md",
    lane: "low",
    accent: "#6FA800",
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getAllProjectSlugs(): string[] {
  return PROJECTS.map((project) => project.slug);
}
