import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-cormorant" });
const ui = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-source" });

const title = "Schola Saga — The Saga Dog Labs School of Music";
const description = "A free, AI-tutored music school built on public-domain music. Learn to sing and play one phrase at a time.";

export const metadata: Metadata = {
  metadataBase: new URL("https://schola.sagadoglabs.com"),
  title,
  description,
  openGraph: {
    type: "website",
    siteName: "Schola Saga",
    url: "/",
    title,
    description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Schola Saga — The Saga Dog Labs School of Music" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
};

export const viewport: Viewport = { themeColor: "#2a0a10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
