import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { connectDB } from "@/lib/db";
import { Category, HeroSection, Product, Review, StoreSetting, TrendingItem } from "@/models";

const HOME_TAG = "home";

export interface HomeCategory {
  name: string;
  slug: string;
  gender?: string;
  image?: string;
}

export interface HomeProduct {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  images: string[];
  rating: number;
  reviewsCount: number;
  categories: HomeCategory[];
}

export interface HomeHero {
  title: string;
  subtitle?: string;
  image?: string;
  leftImage?: string;
  rightImage?: string;
  ctaText?: string;
  ctaLink?: string;
}

export interface HomeTrending {
  name: string;
  slug: string;
  image: string;
}

export interface HomeData {
  heroes: HomeHero[];
  trending: HomeTrending[];
  trendingPosition: string;
  products: HomeProduct[];
  categories: HomeCategory[];
}

const EMPTY: HomeData = {
  heroes: [],
  trending: [],
  trendingPosition: "below-products",
  products: [],
  categories: [],
};

// Everything the home page shows, cached long enough to be part of the
// prerendered page. Admin edits refresh it at once through refreshHomePage();
// the 5 minute revalidate only covers changes made outside the admin.
//
// Errors are left to throw: a running site then keeps its last good page, and a
// production build that cannot reach its database fails instead of shipping an
// empty store.
export async function getHomeData(): Promise<HomeData> {
  "use cache";
  cacheTag(HOME_TAG);

  // Preview and local builds have no database configured but must still build
  if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD && !process.env.MONGODB_URI) {
    cacheLife({ stale: 30, revalidate: 1, expire: 3600 });
    return EMPTY;
  }

  cacheLife({ stale: 300, revalidate: 300, expire: 60 * 60 * 24 * 7 });

  await connectDB();
  const [heroes, trendingItems, setting, products, reviews, categories] = await Promise.all([
    HeroSection.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    TrendingItem.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    StoreSetting.findOne({ key: "trending_section_position" }).lean(),
    Product.find({}).lean(),
    Review.find({}, { productId: 1, rating: 1 }).lean(),
    Category.find({}).sort({ sortOrder: 1 }).lean(),
  ]);

  const categoryMap = new Map(categories.map((c) => [String(c._id), c]));

  const ratingsByProduct = new Map<string, number[]>();
  for (const r of reviews) {
    const id = String(r.productId);
    const list = ratingsByProduct.get(id);
    if (list) list.push(r.rating);
    else ratingsByProduct.set(id, [r.rating]);
  }

  const trending: HomeTrending[] =
    trendingItems.length > 0
      ? trendingItems.map((item) => ({
          name: item.name,
          slug: item.ctaLink.replace(/^\//, ""),
          image: item.image,
        }))
      : products
          .filter((p) => p.isTrending)
          .slice(0, 4)
          .map((p) => ({ name: p.name, slug: `product/${p.slug}`, image: p.images?.[0] }));

  const data: HomeData = {
    heroes: heroes.map((h) => ({
      title: h.title,
      subtitle: h.subtitle,
      image: h.image,
      leftImage: h.leftImage || h.image,
      rightImage: h.rightImage,
      ctaText: h.ctaText,
      ctaLink: h.ctaLink,
    })),
    trending,
    trendingPosition: setting?.value || EMPTY.trendingPosition,
    products: products.map((p) => {
      const ratings = ratingsByProduct.get(String(p._id)) || [];
      const average = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : 0;
      return {
        _id: String(p._id),
        name: p.name,
        slug: p.slug,
        sku: p.sku || "",
        price: p.price,
        images: p.images || [],
        rating: Math.round(average * 10) / 10,
        reviewsCount: ratings.length,
        categories: (p.categoryIds || []).flatMap((id: unknown) => {
          const c = categoryMap.get(String(id));
          return c ? [{ name: c.name, slug: c.slug, gender: c.gender }] : [];
        }),
      };
    }),
    categories: categories
      .filter((c) => c.isActive)
      .map((c) => ({ name: c.name, slug: c.slug, gender: c.gender, image: c.image })),
  };

  return JSON.parse(JSON.stringify(data));
}

/** Call after any change that shows on the home page. */
export function refreshHomePage(): void {
  revalidateTag(HOME_TAG, { expire: 0 });
}
