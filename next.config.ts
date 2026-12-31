import type { NextConfig } from "next";

/** Projetos de demonstração que existiam na versão anterior do site. */
const OLD_PROJECTS = [
  "site-filadelfia",
  "pdv-lanchonete",
  "landing-page-alpha",
  "sistema-gestao-beta",
  "app-mobile-gamma",
  "ecommerce-delta",
];

const nextConfig: NextConfig = {
  // A Hostinger bloqueia as conexões locais que o Turbopack usa para falar com processos filhos.
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads" },
  async redirects() {
    return OLD_PROJECTS.map((slug) => ({
      source: `/projetos/${slug}`,
      destination: "/#projetos",
      permanent: false,
    }));
  },
};

export default nextConfig;
