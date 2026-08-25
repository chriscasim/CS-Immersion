import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anatomy of a Frontier AI Cyber Attack",
  description: "A five-day immersive cyber operations reconstruction.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
