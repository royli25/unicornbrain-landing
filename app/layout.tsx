import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Agentation } from "agentation";
import "./globals.css";

const aspekta = localFont({
  src: "./fonts/aspekta-latin.woff2",
  variable: "--font-aspekta",
  weight: "100 900",
  display: "swap",
});

const title = "Unicorn Brain: one brain for every agent on your team";
const description = "Shared agent context for fast-moving teams. What one session decides, every other session knows.";

export const metadata: Metadata = {
  title,
  description,
  icons: { icon: "/icon.svg" },
  openGraph: { title, description, type: "website", siteName: "Unicorn Brain" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#09090b", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${aspekta.variable}`} data-scroll-behavior="smooth">
      <body>
        {children}
        {process.env.NODE_ENV === "development" && <Agentation endpoint="http://localhost:4747" />}
      </body>
    </html>
  );
}
