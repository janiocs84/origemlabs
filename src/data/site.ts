export const SITE = {
  name: "Origem Labs",
  url: "https://origemlabs.com",
  email: "contato@origemlabs.com",
  instagram: "origem_labs",
  /** Número com DDI e DDD, só dígitos (ex.: "5582999999999"). Vazio esconde o botão. */
  whatsapp: "",
  description:
    "Sistemas, sites e aplicativos sob medida para empresas, associações e federações.",
} as const;

export const MAILTO = `mailto:${SITE.email}?subject=${encodeURIComponent("Quero conversar sobre um projeto")}`;

export const SERVICES = [
  {
    title: "Sistemas de gestão",
    text: "Painéis, cadastros, permissões, metas e comissões em um lugar só, ligados ao sistema que a empresa já usa.",
  },
  {
    title: "Operação em tempo real",
    text: "Telas para quem trabalha no balcão, na quadra ou na rua, que continuam funcionando quando a internet cai.",
  },
  {
    title: "Mapas e indicadores",
    text: "Seus dados viram mapa, ranking e meta, para decidir onde agir primeiro.",
  },
  {
    title: "Sites que chamam atenção",
    text: "Páginas com cena própria, como esta, leves no celular e fáceis de achar no Google.",
  },
] as const;

export const MANIFESTO = [
  { title: "Nada de modelo pronto.", text: "Cada sistema começa do problema de quem vai usar, não de um tema comprado." },
  { title: "Tem que aguentar o mundo real.", text: "Internet que cai, tela pequena, gente com pressa. É para isso que a gente testa." },
  { title: "Você vê antes de a obra começar.", text: "Primeiro um protótipo que dá para clicar. Depois, o sistema." },
] as const;

export const STEPS = [
  { title: "Conversa", text: "Você conta o problema e quem vai usar." },
  { title: "Protótipo", text: "Você vê e clica antes de a construção começar." },
  { title: "Construção", text: "Entregas em partes, para corrigir cedo." },
  { title: "No ar", text: "Publicação, acompanhamento e ajustes." },
] as const;
