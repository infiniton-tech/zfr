"use client";

import Link from "next/link";
import Image from "next/image";
import { HERO_IMAGE_WIDTH } from "./hero-image";
import { sizedImage } from "@/lib/images";
import { normalizeHref } from "@/lib/utils";

interface HeroSectionProps {
  title: string;
  subtitle?: string;
  image?: string;
  leftImage?: string;
  rightImage?: string;
  ctaText: string;
  ctaLink: string;
  /** Off where the page preloads the banner itself, so hidden layouts download nothing */
  priority?: boolean;
}

export function HeroSection({ title, subtitle, image, leftImage, rightImage, ctaText, ctaLink, priority = true }: HeroSectionProps) {
  const hasDualImages = leftImage && rightImage && leftImage !== rightImage;
  const singleImage = leftImage || image || "";

  return (
    <section className="relative h-full w-full flex flex-col md:flex-row overflow-hidden">
      {hasDualImages ? (
        <>
          {/* Left Image */}
          <div className="relative w-full md:w-1/2 h-1/2 md:h-full">
            <Image
              src={sizedImage(leftImage, HERO_IMAGE_WIDTH)}
              alt={`${title} left`}
              fill
              className="object-cover"
              priority={priority}
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          {/* Right Image */}
          <div className="relative w-full md:w-1/2 h-1/2 md:h-full">
            <Image
              src={sizedImage(rightImage, HERO_IMAGE_WIDTH)}
              alt={`${title} right`}
              fill
              className="object-cover"
              priority={priority}
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </>
      ) : (
        /* Full Width Single Image */
        <div className="relative w-full h-full">
          <Image
            src={sizedImage(singleImage, HERO_IMAGE_WIDTH)}
            alt={title}
            fill
            className="object-cover"
            priority={priority}
            sizes="100vw"
          />
        </div>
      )}

      {/* Dark gradient overlay for text and header readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none z-10" />

      {/* Centered Text Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-16 md:pb-20 text-ivory text-center px-6 z-20">
        <h2 className="font-serif text-3xl md:text-5xl mb-4 drop-shadow-lg">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm md:text-lg mb-8 opacity-90 drop-shadow">
            {subtitle}
          </p>
        )}
        <Link
          href={normalizeHref(ctaLink)}
          className="inline-block bg-brand hover:bg-brand-hover text-ivory text-lg px-8 py-3 rounded-xl shadow-lg transition-colors"
        >
          {ctaText}
        </Link>
      </div>
    </section>
  );
}
