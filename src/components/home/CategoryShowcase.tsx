import Link from "next/link";
import Image from "next/image";
import { sizedImage } from "@/lib/images";

export interface ShowcaseCategory {
  name: string;
  slug: string;
  gender?: string;
  image?: string;
}

function Tile({ cat, className, sizes }: { cat: ShowcaseCategory; className?: string; sizes: string }) {
  return (
    <Link
      href={`/${cat.gender || "man"}/${cat.slug}`}
      className={`group relative block overflow-hidden rounded-xl bg-green-deep ${className ?? ""}`}
    >
      {cat.image && (
        <Image
          src={sizedImage(cat.image, 1000)}
          alt={cat.name}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
      <span className="absolute inset-x-0 bottom-4 flex justify-center px-2">
        <span className="border-b border-white pb-1 text-center text-[13px] md:text-sm uppercase tracking-[0.12em] text-white drop-shadow">
          {cat.name}
        </span>
      </span>
    </Link>
  );
}

/**
 * Category segments as photo tiles: each group of three is one tall
 * tile beside two stacked ones, with the tall side alternating.
 */
export function CategoryShowcase({ categories }: { categories: ShowcaseCategory[] }) {
  if (categories.length === 0) return null;

  const groups: ShowcaseCategory[][] = [];
  for (let i = 0; i < categories.length; i += 3) groups.push(categories.slice(i, i + 3));

  return (
    <section className="px-4 md:px-12 pt-8 md:pt-12">
      <h2 className="mb-5 text-center font-serif text-2xl md:text-3xl uppercase tracking-[0.14em] text-ivory">
        Shop by category
      </h2>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-3 lg:grid-cols-3">
        {groups.map((group, gi) => {
          const sizes = "(max-width: 768px) 50vw, 20vw";
          if (group.length === 3) {
            const tallFirst = gi % 2 === 0;
            return (
              <div key={gi} className="grid aspect-[4/5] grid-cols-2 grid-rows-2 gap-2 md:gap-3">
                <Tile cat={group[0]} sizes={sizes} className={`row-span-2 ${tallFirst ? "" : "col-start-2 row-start-1"}`} />
                <Tile cat={group[1]} sizes={sizes} />
                <Tile cat={group[2]} sizes={sizes} />
              </div>
            );
          }
          return (
            <div key={gi} className={`grid gap-2 md:gap-3 ${group.length === 2 ? "aspect-[4/3] grid-cols-2 md:aspect-[4/5]" : "aspect-[16/9] md:aspect-[4/5]"}`}>
              {group.map((cat) => (
                <Tile key={cat.slug} cat={cat} sizes={group.length === 2 ? sizes : "(max-width: 768px) 100vw, 33vw"} />
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
