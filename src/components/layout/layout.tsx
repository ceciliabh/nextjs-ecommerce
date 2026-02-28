import "./globals.css";
import type { Metadata } from "next";
import Navbar from "@/src/components/layout/Navbar";

export const metadata: Metadata = {
  title: "PetLovers Shop",
  description: "Marketplace moderno de artículos para mascotas",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-800 antialiased">
        {/* Navbar fija */}
        <Navbar />

        {/* Contenedor principal */}
        <main className="min-h-screen px-6 py-8 max-w-7xl mx-auto">
          {children}
        </main>
      </body>
    </html>
  );
}