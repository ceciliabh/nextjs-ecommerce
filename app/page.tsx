import Link from "next/link";
import { ArrowRight, Clock3, Leaf, MapPin, ShieldCheck } from "lucide-react";
import { tenants } from "@/src/lib/products";

export default function Home() {
  return (
    <main className="branch-landing">
      <header className="landing-header page-wrap">
        <Link href="/" className="brand-lockup" aria-label="La Huerta, inicio">
          <span className="brand-mark"><Leaf size={23} strokeWidth={2.2} /></span>
          <span className="brand-copy"><strong>la huerta</strong><small>FRESCO, RICO Y DE AQUÍ</small></span>
        </Link>
        <div className="landing-location"><MapPin size={16} /><span>Un mercado cerca de ti</span></div>
      </header>

      <section className="welcome page-wrap">
        <div className="welcome-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> Del mercado a tu mesa</span>
          <h1>Lo bueno de cada día, <em>empieza fresco.</em></h1>
          <p>Elige una tienda independiente y descubre frutas, verduras y productos seleccionados para tu mesa.</p>
          <div className="welcome-trust">
            <span><Leaf size={16} /> Frescura de temporada</span>
            <span><ShieldCheck size={16} /> Selección con cuidado</span>
          </div>
        </div>
        <div className="welcome-photo" role="img" aria-label="Canasta con frutas y verduras frescas">
          <div className="photo-note"><span>BUENO, FRESCO, LOCAL</span><strong>Así se disfruta<br />el mercado.</strong></div>
        </div>
      </section>

      <section className="branch-section page-wrap" aria-labelledby="branch-title">
        <div className="section-heading branch-heading">
          <div><span className="eyebrow">Encuentra tu tienda</span><h2 id="branch-title">¿A cuál tienda vamos?</h2></div>
          <p>El catálogo y la disponibilidad cambian según la sucursal.</p>
        </div>
        <div className="branch-grid">
          {tenants.map((branch, index) => (
            <article className="branch-card" key={branch.id}>
              <div className="branch-card-photo" style={{ backgroundImage: `linear-gradient(180deg, transparent 38%, rgba(23, 49, 34, .58)), url("${branch.image}")` }}>
                <span className="branch-number">0{index + 1}</span>
                <span className="branch-photo-label"><MapPin size={14} /> Mercado de barrio</span>
              </div>
              <div className="branch-card-content">
                <div><span className="branch-kicker">{branch.shortName}</span><h3>{branch.tagline}</h3></div>
                <p>{branch.description}</p>
                <div className="branch-meta"><MapPin size={15} /><span>{branch.address}</span><Clock3 size={15} /><span>{branch.hours}</span></div>
                <Link href={`/tienda/${branch.slug}`} className="button button-primary branch-enter">Entrar a la tienda <ArrowRight size={17} /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="landing-footer page-wrap"><span>© 2026 La Huerta · Mercado de barrio</span><span>Fresco, rico y de aquí.</span></footer>
    </main>
  );
}
