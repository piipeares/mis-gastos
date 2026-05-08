import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: 'swap', // Mejora la carga percibida
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Mis Gastos - Control de Gastos Inteligente",
  description: "Aplicación PWA para el control de gastos con procesamiento de tickets por IA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col font-inter">{children}</body>
    </html>
  );
}
