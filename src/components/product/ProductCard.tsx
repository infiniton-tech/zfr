"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { useWishlist } from "@/store/wishlist";
import { sizedImage } from "@/lib/images";
import { cn, formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice?: number;
    images: string[];
    colors?: Array<{ name: string; hex: string }>;
    isNewArrival?: boolean;
    isSale?: boolean;
    rating?: number;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { toggle, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(product._id);

  return (
    <div className="surface group flex flex-col h-full rounded-2xl p-2.5 md:p-3 shadow-md shadow-black/10">
      {/* Image Container */}
      <div className="relative block aspect-[3/4] overflow-hidden rounded-xl bg-muted mb-2.5">
        <Link href={`/product/${product.slug}`} className="block relative w-full h-full">
          {product.images?.[0] && (
            <Image
              src={sizedImage(product.images[0], 600)}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          )}
        </Link>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle(product._id);
          }}
          className={cn(
            "absolute top-2 right-2 p-2 rounded-full shadow-sm backdrop-blur-sm transition-all duration-300 z-10",
            inWishlist
              ? "bg-ivory text-brand scale-105"
              : "bg-ivory/85 hover:bg-ivory text-ink/70 hover:text-brand hover:scale-105"
          )}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={cn("w-3.5 h-3.5 md:w-4 md:h-4", inWishlist && "fill-current")} />
        </button>
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 justify-between px-1 pb-1">
        <div>
          {/* Color swatches */}
          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1 mb-1">
              {product.colors.slice(0, 4).map((color) => (
                <div
                  key={color.name}
                  className="w-2.5 h-2.5 rounded-full border border-border"
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>
          )}

          <Link
            href={`/product/${product.slug}`}
            className="text-sm text-ink line-clamp-2 leading-snug hover:text-brand transition-colors"
          >
            {product.name}
            {product.isSale ? (
              <span className="ml-1.5 inline-block align-middle bg-brand text-ivory text-[11px] font-medium px-2 py-0.5 rounded-md">
                Sale
              </span>
            ) : product.isNewArrival ? (
              <span className="ml-1.5 inline-block align-middle bg-brand text-ivory text-[11px] font-medium px-2 py-0.5 rounded-md">
                New
              </span>
            ) : null}
          </Link>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-sm font-semibold text-ink">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-[11px] text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          {product.rating ? (
            <div className="flex items-center text-[11px] text-amber-600 font-medium shrink-0">
              ★ {product.rating}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
