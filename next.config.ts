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
  async redirects() {
    return OLD_PROJECTS.map((slug) => ({
      source: `/projetos/${slug}`,
      destination: "/#projetos",
      permanent: false,
    }));
  },
};

export default nextConfig;
