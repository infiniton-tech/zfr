import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WelcomeSplash } from "@/components/home/WelcomeSplash";
import { HomeClient } from "@/components/home/HomeClient";
import { HERO_IMAGE_WIDTH } from "@/components/home/hero-image";
import { getHomeData } from "@/lib/home-data";
import { sizedImage } from "@/lib/images";

export default async function HomePage() {
  const { heroes, trending, trendingPosition, products, categories } = await getHomeData();

  // Only the first banner is fetched early, and its right half only where it is
  // shown. Everything else loads as it comes into view.
  const firstHero = heroes[0];

  return (
    <>
      {firstHero?.leftImage && (
        <link rel="preload" as="image" href={sizedImage(firstHero.leftImage, HERO_IMAGE_WIDTH)} fetchPriority="high" />
      )}
      {firstHero?.rightImage && firstHero.rightImage !== firstHero.leftImage && (
        <link
          rel="preload"
          as="image"
          href={sizedImage(firstHero.rightImage, HERO_IMAGE_WIDTH)}
          media="(min-width: 768px)"
          fetchPriority="high"
        />
      )}
      <WelcomeSplash />
      <Header />
      <main>
        <HomeClient
          heroes={heroes}
          trending={trending}
          position={trendingPosition}
          products={products}
          categories={categories}
        />
      </main>
      <Footer />
    </>
  );
}
