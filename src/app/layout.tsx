import type { Metadata } from "next";
import { Bagel_Fat_One, Onest, Pixelify_Sans } from "next/font/google";
import { SITE } from "@/data/site";
import "./globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });
const bagel = Bagel_Fat_One({ variable: "--font-bagel", subsets: ["latin"], weight: "400" });
const pixelify = Pixelify_Sans({ variable: "--font-pixelify", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Origem Labs | Sistemas, sites e aplicativos sob medida", template: "%s | Origem Labs" },
  description: SITE.description,
  icons: { icon: [{ url: "/fav_01.svg", type: "image/svg+xml" }] },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.name,
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${onest.variable} ${bagel.variable} ${pixelify.variable}`}>
      <body>{children}</body>
    </html>
  );
}
