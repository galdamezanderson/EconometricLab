import { Suspense } from "react";
import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Econometric Lab | Análisis del Sector Manufacturero en El Salvador",
    template: "%s | Econometric Lab",
  },
  description:
    "Plataforma de análisis económico y econométrico sobre la participación del sector manufacturero en el PIB de El Salvador (1965–2025) y pronósticos 2026–2030.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <Suspense
          fallback={
            <div className="h-16 border-b border-slate-200 bg-white" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
