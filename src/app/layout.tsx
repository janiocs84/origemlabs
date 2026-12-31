import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { SITE } from "@/data/site";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Origem Labs | Sistemas, sites e aplicativos sob medida", template: "%s | Origem Labs" },
  description: SITE.description,
  icons: { icon: [{ url: "/fav_01.svg", type: "image/svg+xml" }] },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.name,
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={schibsted.variable}>
      <body>{children}</body>
    </html>
  );
}
