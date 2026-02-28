"use client";

import { useCart } from "@/src/context/CartContext";

export default function CartPage() {
  const { cart, removeFromCart, decreaseQuantity, addToCart } = useCart();

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty 🛒</h1>
      </div>
    );
  }

  const total = cart.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <div className="max-w-4xl mx-auto py-12">
      <h1 className="text-2xl font-bold mb-8">Your Cart</h1>

      <div className="space-y-6">
        {cart.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center bg-gray-100 p-4 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="text-3xl">{item.image}</div>
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-gray-500">
                  ${item.price} x {item.quantity}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => decreaseQuantity(item.id)}
                className="px-3 py-1 bg-gray-300 rounded"
              >
                -
              </button>

              <button
                onClick={() => addToCart(item)}
                className="px-3 py-1 bg-gray-300 rounded"
              >
                +
              </button>

              <button
                onClick={() => removeFromCart(item.id)}
                className="px-3 py-1 bg-red-500 text-white rounded"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 text-right">
        <p className="text-xl font-bold">Total: ${total}</p>
      </div>
    </div>
  );
}