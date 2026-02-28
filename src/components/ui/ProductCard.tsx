import Link from "next/link";

interface Props {
  id: number;
  name: string;
  price: number;
  image: string;
}

export default function ProductCard({ id, name, price, image }: Props) {
  return (
    <Link
      href={`/product/${id}`}
      className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
    >
      <div className="aspect-square bg-gray-100 flex items-center justify-center">
        <span className="text-4xl">{image}</span>
      </div>

      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-800 truncate">
          {name}
        </h3>

        <p className="text-cyan-500 font-semibold mt-2">
          ${price}
        </p>
      </div>
    </Link>
  );
}