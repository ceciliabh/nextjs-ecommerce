import { products } from "@/src/lib/products";
import AddToCartButton from "@/src/components/AddToCartButton";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductDetail({ params }: Props) {
  const { id } = await params;

  const product = products.find((p) => p.id === Number(id));

  if (!product) {
    return <div className="py-20 text-center">Product not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto py-12">
      <div className="grid md:grid-cols-2 gap-10">

        {/* Image */}
        <div className="aspect-square bg-gray-100 rounded-2xl flex items-center justify-center text-6xl">
          {product.image}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-2xl font-bold">
            {product.name}
          </h1>

          <p className="text-cyan-500 text-xl font-semibold mt-4">
            ${product.price}
          </p>

          <p className="text-gray-500 mt-6 leading-relaxed">
            {product.description}
          </p>

          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}