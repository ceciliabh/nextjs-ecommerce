export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
}

export const products: Product[] = [
  {
    id: 1,
    name: "Cozy Pet Sweater",
    price: 29,
    description:
      "Soft and warm sweater designed for comfort and style.",
    image: "🧥",
    category: "clothing",
  },
  {
    id: 2,
    name: "Chew Toy Bone",
    price: 12,
    description:
      "Durable chew toy perfect for playful pets.",
    image: "🦴",
    category: "toys",
  },
  {
    id: 3,
    name: "Luxury Pet Bed",
    price: 89,
    description:
      "Ultra comfortable bed for deep and relaxing sleep.",
    image: "🛏️",
    category: "accessories",
  },
  {
    id: 4,
    name: "Cute Bow Collar",
    price: 18,
    description:
      "Adjustable collar with adorable bow detail.",
    image: "🎀",
    category: "collars",
  },
];