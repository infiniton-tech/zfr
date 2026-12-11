"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/cart";
import { toast } from "sonner";

import { trackEvent } from "@/lib/tracker";

interface AddToCartProps {
  product: {
    _id: string;
    name: string;
    images: string[];
    price: number;
    sizes?: Array<{ name: string; inStock: boolean }>;
    colors?: Array<{ name: string; hex: string }>;
    stockQuantity?: number;
  };
}

export function AddToCart({ product }: AddToCartProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const { addItem } = useCart();
  const router = useRouter();

  const addProductToCart = () => {
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      toast.error("Please select a size");
      return false;
    }
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      toast.error("Please select a color");
      return false;
    }

    addItem({
      productId: product._id,
      name: product.name,
      image: product.images[0],
      price: product.price,
      quantity: 1,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    });

    // Track cart add event
    trackEvent("cart_add", product._id, {
      name: product.name,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
      price: product.price,
    });

    return true;
  };

  const handleAddToCart = () => {
    if (addProductToCart()) {
      toast.success(`${product.name} added to cart`);
    }
  };

  const handleBuyNow = () => {
    if (addProductToCart()) {
      router.push("/checkout");
    }
  };

  return (
    <div className="space-y-6">
      {/* Colors */}
      {product.colors && product.colors.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2">Color</p>
          <div className="flex items-center gap-2">
            {product.colors.map((color) => (
              <button
                key={color.name}
                onClick={() => setSelectedColor(color.name)}
                className={`w-8 h-8 rounded-full border-2 transition-colors ${
                  selectedColor === color.name ? "border-brand" : "border-transparent hover:border-gray-400"
                }`}
                style={{ backgroundColor: color.hex }}
                title={color.name}
              />
            ))}
          </div>
        </div>
      )}

      {/* Sizes */}
      {product.sizes && product.sizes.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2">Size</p>
          <div className="flex items-center gap-2 flex-wrap">
            {product.sizes.map((size) => (
              <button
                key={size.name}
                disabled={!size.inStock}
                onClick={() => setSelectedSize(size.name)}
                className={`min-w-[48px] px-3 py-2 text-xs border transition-colors ${
                  selectedSize === size.name
                    ? "bg-brand text-ivory border-brand"
                    : size.inStock
                    ? "border-border hover:border-brand"
                    : "border-border text-muted-foreground line-through cursor-not-allowed"
                }`}
              >
                {size.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add to cart / Buy now buttons */}
      {product.stockQuantity !== undefined && product.stockQuantity <= 0 ? (
        <button
          disabled
          className="w-full bg-gray-200 text-gray-400 text-xs font-medium tracking-[0.2em] py-4 cursor-not-allowed uppercase"
        >
          Out of Stock
        </button>
      ) : (
        <div className="space-y-3">
          <button
            onClick={handleBuyNow}
            className="w-full bg-brand text-ivory text-xs font-medium tracking-[0.2em] py-4 hover:bg-brand-hover transition-colors uppercase"
          >
            Buy Now
          </button>
          <button
            onClick={handleAddToCart}
            className="w-full border border-brand text-ink text-xs font-medium tracking-[0.2em] py-4 hover:bg-brand hover:text-ivory transition-colors uppercase"
          >
            Add to Cart
          </button>
        </div>
      )}
    </div>
  );
}
