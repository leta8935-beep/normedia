import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { getCatalog } from "@/db/queries";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Normedia — видео-хостинг",
    template: "%s · Normedia",
  },
  description:
    "Normedia — видео-хостинг с папками, каналами и стеклянными субтитрами. Смотрите ролики и обсуждайте их в комментариях.",
  keywords: ["Normedia", "видео", "видео-хостинг", "папки", "каналы", "субтитры"],
  openGraph: {
    title: "Normedia — видео-хостинг",
    description:
      "Каталог видео с папками, каналами и настраиваемыми стеклянными субтитрами.",
    type: "website",
    locale: "ru_RU",
    siteName: "Normedia",
  },
};

export const viewport: Viewport = {
  themeColor: "#06060b",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const catalog = await getCatalog();

  return (
    <html lang="ru" className={manrope.variable}>
      <body>
        <Shell folders={catalog.folders} authors={catalog.authors}>{children}</Shell>
      </body>
    </html>
  );
}
