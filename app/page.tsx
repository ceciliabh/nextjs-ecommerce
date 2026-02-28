import CategoryCard from "@/src/components/ui/CategoryCard";
import ProductCard from "@/src/components/ui/ProductCard";
import { products } from "@/src/lib/products";

export default function Home() {
  return (
    <div className="flex flex-col">

      {/* HERO SECTION */}
      <section className="flex flex-col items-center text-center py-16">

        <span className="bg-cyan-100 text-cyan-600 text-xs font-semibold px-4 py-2 rounded-full mb-6">
          Marketplace for pets
        </span>

        <h1 className="text-4xl sm:text-5xl font-bold leading-tight max-w-2xl">
          Everything your pet needs,{" "}
          <span className="text-cyan-500">all in one place</span>
        </h1>

        <p className="text-gray-500 mt-6 max-w-xl text-sm sm:text-base">
          Discover toys, clothing, accessories and more. Designed for comfort, quality and happy pets.
        </p>

        <div className="mt-8 flex gap-4">
          <a
            href="/shop"
            className="bg-cyan-500 hover:bg-cyan-600 transition text-white px-6 py-3 rounded-xl text-sm font-medium shadow-md"
          >
            Start Shopping
          </a>

          <a
            href="/login"
            className="border border-gray-300 hover:border-cyan-400 hover:text-cyan-500 transition px-6 py-3 rounded-xl text-sm font-medium"
          >
            Login
          </a>
        </div>

      </section>

      {/* CATEGORIES SECTION */}
      {/* <section className="mt-10 px-2">
        <h2 className="text-xl font-semibold mb-6 text-center">
          Shop by Category
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <CategoryCard title="Toys" emoji="🧸" href="/shop?category=toys" />
          <CategoryCard title="Clothing" emoji="👕" href="/shop?category=clothing" />
          <CategoryCard title="Collars" emoji="🦴" href="/shop?category=collars" />
          <CategoryCard title="Accessories" emoji="🎀" href="/shop?category=accessories" />
        </div>
      </section> */}

      {/* FEATURED PRODUCTS */}
      <section className="mt-20 px-4">
        <h2 className="text-xl font-semibold mb-6 text-center">
          Featured Products
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              price={product.price}
              image={product.image}
            />
          ))}
        </div>
      </section>

    </div>
  );
}