import "./globals.css";
import type { Metadata } from "next";
import { CartProvider } from "@/src/context/CartContext";
import Navbar from "@/src/components/Navbar";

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
      <body className="bg-white text-gray-800">
          <CartProvider>
            <Navbar />
            {children}
          </CartProvider>
      </body>
    </html>
  );
}