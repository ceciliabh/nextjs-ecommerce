import type { Metadata } from "next";
import Navbar from "./Navbar";

export const metadata: Metadata = {
  title: "La Huerta | Fresco, rico y de aquí",
  description: "Frutas, verduras, abarrotes y productos frescos.",
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <><Navbar /><main className="min-h-screen">{children}</main></>;
}
