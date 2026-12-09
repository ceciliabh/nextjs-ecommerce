import "./globals.css";
import type { Metadata } from "next";
import { CartProvider } from "@/src/context/CartContext";

export const metadata: Metadata = {
  title: "La Huerta | Fresco, rico y de aquí",
  description: "Frutas, verduras, abarrotes y productos frescos en tu mercado de confianza.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
