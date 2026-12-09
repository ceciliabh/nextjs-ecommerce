"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, BadgePercent, Clock3, Leaf, MapPin, Sparkles } from "lucide-react";
import type { Branch } from "@/src/lib/products";
import { getBranchProducts } from "@/src/lib/products";
import { getProductPromotionDisplay, type ProductPromotionDisplay } from "@/src/lib/promotions";
import { useBranchPromotions } from "@/src/hooks/useBranchPromotions";
import Navbar from "@/src/components/Navbar";
import CategoryCard from "@/src/components/ui/CategoryCard";
import ProductCard from "@/src/components/ui/ProductCard";

export default function Storefront({ branch }: { branch: Branch }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const products = useMemo(() => getBranchProducts(branch.id), [branch.id]);
  const branchPromotions = useBranchPromotions(branch.id);
  const offers = useMemo(() => new Map<string, ProductPromotionDisplay | null>(products.map((product): [string, ProductPromotionDisplay | null] => [product.id, getProductPromotionDisplay(product, branchPromotions)])), [products, branchPromotions]);
  const promotionalProducts = products.filter((product) => offers.get(product.id));
  const normalizedQuery = query.trim().toLocaleLowerCase("es-MX");
  const visibleProducts = products.filter((product) => {
    const categoryMatches = !selectedCategory || product.category === selectedCategory;
    const searchMatches = !normalizedQuery || product.name.toLocaleLowerCase("es-MX").includes(normalizedQuery);
    return categoryMatches && searchMatches;
  });

  return (
    <div className="storefront">
      <div className="announcement"><Sparkles size={15} /><span>Lo más fresco llega cada mañana</span><span className="announcement-separator">·</span><span>Compra local, come rico</span></div>
      <Navbar branch={branch} query={query} onSearch={setQuery} />
      <main>
        <section className="store-hero page-wrap">
          <div className="hero-copy">
            <span className="eyebrow"><Leaf size={15} /> {branch.tagline}</span>
            <h1>Lo fresco de hoy,<br /><em>directo a tu mesa.</em></h1>
            <p>Frutas, verduras y mucho más, escogido con cariño en {branch.shortName}.</p>
            <div className="hero-actions"><a href="#productos" className="button button-primary">Explorar productos <ArrowRight size={17} /></a><a className="text-link" href="#categorias">Ver categorías <ArrowDown size={16} /></a></div>
            <div className="hero-note"><span className="hero-note-icon"><Clock3 size={17} /></span><span><strong>Fresco cada mañana</strong><small>Selección diaria en nuestra sucursal</small></span></div>
          </div>
          <div className="hero-visual" role="img" aria-label="Frutas y verduras frescas de mercado">
            <div className="hero-sticker"><Leaf size={17} /><span>De aquí,<br />para ti.</span></div>
            <div className="hero-visual-caption"><span>BUENO, FRESCO, LOCAL</span><strong>La temporada<br />se disfruta.</strong></div>
          </div>
        </section>

        <section className="promise-strip page-wrap" aria-label="Nuestro compromiso"><div><Leaf size={19} /><span><strong>Frescura diaria</strong><small>Elegido cada mañana</small></span></div><i /><div><MapPin size={19} /><span><strong>Mercado local</strong><small>Cerca de tu hogar</small></span></div><i /><div><BadgePercent size={19} /><span><strong>Buenos precios</strong><small>Para disfrutar más</small></span></div></section>

        <section className="content-section page-wrap" id="categorias">
          <div className="section-heading"><div><span className="eyebrow">Lo que buscas</span><h2>¿Qué se te antoja?</h2></div><span className="section-side-note">{branch.categories.length} secciones para tu día</span></div>
          <div className="category-grid"><button type="button" className={"category-card category-all" + (selectedCategory === null ? " is-selected" : "")} onClick={() => setSelectedCategory(null)}><span className="category-all-icon"><Leaf size={23} /></span><span className="category-card-copy"><strong>Todo</strong><small>Ver la tienda completa</small></span></button>{branch.categories.map((category) => <CategoryCard key={category.id} category={category} selected={selectedCategory === category.id} onClick={() => { setSelectedCategory(category.id); document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" }); }} />)}</div>
        </section>

        <section className="featured-section">
          <div className="page-wrap">
            <div className="section-heading"><div><span className="eyebrow">Recién llegados</span><h2>Favoritos de la huerta</h2></div><a className="text-link" href="#productos">Ver todo <ArrowRight size={16} /></a></div>
            <div className="product-grid">{products.slice(0, 4).map((product) => <ProductCard product={product} promotion={offers.get(product.id)} key={product.id} />)}</div>
          </div>
        </section>

        {promotionalProducts.length > 0 && <section className="content-section page-wrap promotion-section">
          <div className="promotion-banner"><div className="promotion-icon"><BadgePercent size={24} /></div><div><span className="eyebrow">Ofertas de {branch.shortName}</span><h2>Promociones frescas</h2><p>Beneficios vigentes de esta sucursal, sujetos a sus condiciones y fechas.</p></div><span className="promotion-sun" aria-hidden="true">✳</span></div>
          <div className="product-grid promotion-products">{promotionalProducts.map((product) => <ProductCard product={product} promotion={offers.get(product.id)} key={product.id} />)}</div>
        </section>}

        <section className="content-section page-wrap all-products-section" id="productos">
          <div className="section-heading"><div><span className="eyebrow">El mercado completo</span><h2>{selectedCategory ? branch.categories.find((category) => category.id === selectedCategory)?.name : "Fresco para tu mesa"}</h2></div><span className="section-side-note">{visibleProducts.length} productos</span></div>
          {visibleProducts.length > 0 ? <div className="product-grid">{visibleProducts.map((product) => <ProductCard product={product} promotion={offers.get(product.id)} key={product.id} />)}</div> : <div className="empty-search"><span className="empty-search-icon"><Leaf size={23} /></span><h3>No encontramos ese producto</h3><p>Prueba con otra búsqueda o explora todas las categorías.</p><button type="button" className="button button-outline" onClick={() => { setQuery(""); setSelectedCategory(null); }}>Ver todos los productos</button></div>}
        </section>

        <section className="visit-card page-wrap"><div><span className="eyebrow">Pasa a saludarnos</span><h2>Un mercado de barrio,<br /><em>con sabor a hogar.</em></h2><p>Ven por lo de siempre y descubre algo nuevo de temporada.</p><div className="visit-details"><span><MapPin size={16} />{branch.address}</span><span><Clock3 size={16} />{branch.hours}</span></div></div><div className="visit-image" role="img" aria-label="Productos frescos en el mercado" /></section>
      </main>
      <footer className="store-footer"><div className="page-wrap footer-main"><Link href="/" className="brand-lockup"><span className="brand-mark"><Leaf size={22} /></span><span className="brand-copy"><strong>la huerta</strong><small>FRESCO, RICO Y DE AQUÍ</small></span></Link><p>Un mercado de barrio para disfrutar<br />lo bueno de cada día.</p><div className="footer-contact"><span><MapPin size={16} />{branch.address}</span><span><Clock3 size={16} />{branch.hours}</span><span>{branch.phone}</span></div></div><div className="page-wrap footer-bottom"><span>© 2026 La Huerta · {branch.shortName}</span><span>Gracias por comprar local.</span></div></footer>
    </div>
  );
}
