"use client";

import { useMemo } from "react";
import Link from "next/link";
import { HeroSlider } from "./HeroSlider";
import { TrendingGrid } from "./TrendingGrid";
import { CategoryShowcase } from "./CategoryShowcase";
import { CommunitySection } from "./CommunitySection";
import { ProductCard } from "@/components/product/ProductCard";
import type { HomeCategory, HomeHero, HomeProduct, HomeTrending } from "@/lib/home-data";

interface HomeClientProps {
  heroes: HomeHero[];
  trending: HomeTrending[];
  position: string;
  products: HomeProduct[];
  categories: HomeCategory[];
}

export function HomeClient({ heroes, trending, position, products, categories }: HomeClientProps) {
  const trendingAboveHero = position === "above-heroes";
  const trendingBelowHero = position === "below-heroes" || position === "between-heroes";
  const trendingBelowProducts = !trendingAboveHero && !trendingBelowHero;

  // Category tiles come from backend categories, falling back to those found on products
  const showcaseCategories = useMemo(() => {
    const productCategoriesMap = new Map<string, HomeCategory>();

    products.forEach((p) => {
      p.categories?.forEach((c) => {
        if (!productCategoriesMap.has(c.slug)) {
          productCategoriesMap.set(c.slug, c);
        }
      });
    });

    const productDerivedTabs = Array.from(productCategoriesMap.values());
    const categoryList = categories.length > 0 ? categories : productDerivedTabs;

    // Filter out generic top-level parent container "clothing-man" so subcategories (Panjabi, Shirts, Pants, T-shirts, Trousers, Jeans, Shoes, Accessories) show clearly
    const subCategories = categoryList.filter((c) => c.slug !== "clothing-man" && c.slug !== "clothing");

    return subCategories;
  }, [categories, products]);

  // Shared Product Grid Component
  const productGrid = (isMobile: boolean) => (
    <div className={isMobile ? "px-4" : "px-6 md:px-12"}>
      <h2 className="text-lg md:text-xl text-sage mt-8 mb-4">Best sellers</h2>
      {products.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground rounded-2xl bg-muted">
          No products yet.
        </div>
      ) : (
        <div className={`grid ${isMobile ? "grid-cols-2 gap-3" : "grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5"}`}>
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* MOBILE HOME PAGE */}
      <div className="block md:hidden bg-background min-h-screen pt-[56px] pb-20">
        {trendingAboveHero && <TrendingGrid initialCategories={trending} />}
        <HeroSlider heroes={heroes} compact />
        <CategoryShowcase categories={showcaseCategories} />
        {productGrid(true)}
        {products.length > 0 && (
          <div className="mt-8 mb-12 flex justify-center px-4">
            <Link
              href="/man"
              className="px-10 py-3 rounded-xl border-2 border-ivory text-base text-ivory hover:bg-ivory hover:text-green transition-colors"
            >
              View all
            </Link>
          </div>
        )}
        <div className="mt-8">
          {(trendingBelowHero || trendingBelowProducts) && <TrendingGrid initialCategories={trending} />}
          <CommunitySection />
        </div>
      </div>

      {/* DESKTOP HOME PAGE */}
      <div className="hidden md:block pt-[56px]">
        {trendingAboveHero && <TrendingGrid initialCategories={trending} />}
        <HeroSlider heroes={heroes} />
        <CategoryShowcase categories={showcaseCategories} />
        {productGrid(false)}
        {products.length > 0 && (
          <div className="mt-10 mb-16 flex justify-center px-6 md:px-12">
            <Link
              href="/man"
              className="px-10 py-3 rounded-xl border-2 border-ivory text-base text-ivory hover:bg-ivory hover:text-green transition-colors"
            >
              View all
            </Link>
          </div>
        )}
        {(trendingBelowHero || trendingBelowProducts) && (
          <div className="pt-4 md:pt-8">
            <TrendingGrid initialCategories={trending} />
          </div>
        )}
        <CommunitySection />
      </div>
    </>
  );
}
