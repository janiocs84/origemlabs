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
    example: "mutual-lab",
  },
  {
    title: "Operação em tempo real",
    text: "Telas para quem trabalha no balcão, na quadra ou na rua, que continuam funcionando quando a internet cai.",
    example: "karate-lab",
  },
  {
    title: "Sites que geram contato",
    text: "Páginas rápidas e claras, com pedido de cotação que chega pronto no WhatsApp da equipe.",
    example: "jr-protecao-veicular",
  },
] as const;

export const STEPS = [
  { title: "Conversa", text: "Você conta o problema e quem vai usar." },
  { title: "Protótipo", text: "Você vê e clica antes de a construção começar." },
  { title: "Construção", text: "Entregas em partes, para corrigir cedo." },
  { title: "No ar", text: "Publicação, acompanhamento e ajustes." },
] as const;
