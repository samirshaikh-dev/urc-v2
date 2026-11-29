"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { Container } from "@/components/ui/container";
import { QuoteModal } from "@/components/products/quote-modal";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary-url";

export function ProductBento() {
  const [productsList, setProductsList] = useState(PRODUCTS);
  const [selectedProductForQuote, setSelectedProductForQuote] = useState(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    slidesToScroll: 1,
    breakpoints: {
      "(min-width: 768px)": { slidesToScroll: 2 },
      "(min-width: 1024px)": { slidesToScroll: 3 },
    },
  });

  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState([]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onSelect = useCallback((api) => {
    setSelectedIndex(api.selectedScrollSnap());
    setPrevBtnDisabled(!api.canScrollPrev());
    setNextBtnDisabled(!api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi);
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  useEffect(() => {
    let isMounted = true;
    async function loadLiveProducts() {
      try {
        const res = await fetch("/api/products?limit=12");
        if (res.ok) {
          const json = await res.json();
          if (isMounted && Array.isArray(json.data) && json.data.length > 0) {
            setProductsList(json.data);
          }
        }
      } catch {
        // Gracefully keep initial PRODUCTS
      }
    }
    loadLiveProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (emblaApi) {
      emblaApi.reInit();
    }
  }, [emblaApi, productsList]);

  return (
    <section
      id="products"
      tabIndex={-1}
      aria-labelledby="product-catalogue-heading"
      className="border-t border-line bg-white py-16 sm:py-24 focus:outline-none scroll-mt-24"
    >
      <Container>
        {/* Header with Navigation Controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-ink">
              Product Catalogue
            </span>
            <h2
              id="product-catalogue-heading"
              className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-4xl"
            >
              Engineered cork materials &amp; cut components
            </h2>
          </div>

          {/* Carousel Arrows & Action */}
          <div className="flex items-center gap-3">
            <Link
              href="/products"
              className="hidden sm:inline-flex items-center text-xs font-semibold text-maroon hover:underline mr-1"
            >
              View full catalog →
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={scrollPrev}
                disabled={prevBtnDisabled}
                aria-label="Previous slide"
                className="flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-maroon hover:text-maroon disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={scrollNext}
                disabled={nextBtnDisabled}
                aria-label="Next slide"
                className="flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-maroon hover:text-maroon disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Embla Carousel Viewport */}
        <div className="mt-10 overflow-hidden" ref={emblaRef}>
          <div className="flex -ml-6 touch-pan-y">
            {productsList.map((product) => {
              const detailUrl =
                product.url ||
                `/products/${product.category || product.categorySlug || "cork-products"}/${product.slug}`;
              const imageSrc =
                product.imageUrl || product.image || "/images/placeholder-product.jpg";
              const description =
                product.shortDescription || product.seoDescription || product.introduction || "";

              return (
                <div
                  key={product.id || product.slug}
                  className="min-w-0 flex-[0_0_100%] pl-6 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
                >
                  <div className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-line bg-page/40 transition-all duration-200 hover:border-maroon/30 hover:bg-white hover:shadow-xs">
                    <div>
                      {/* Product Image */}
                      <Link
                        href={detailUrl}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="relative block aspect-[16/10] w-full overflow-hidden bg-field"
                      >
                        <Image
                          src={optimizeCloudinaryUrl(imageSrc, { width: 800 })}
                          alt={product.name}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                        {product.badge && (
                          <div className="absolute top-3 left-3 z-10">
                            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-maroon shadow-xs backdrop-blur-xs border border-line/60">
                              {product.badge}
                            </span>
                          </div>
                        )}
                      </Link>

                      {/* Card Content */}
                      <div className="p-6">
                        <h3 className="text-lg font-semibold tracking-tight text-ink group-hover:text-maroon transition-colors">
                          <Link href={detailUrl} className="hover:underline">
                            {product.name}
                          </Link>
                        </h3>

                        {description && (
                          <p className="mt-2.5 text-xs leading-relaxed text-muted sm:text-sm line-clamp-3">
                            {description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="border-t border-line/70 bg-white px-6 py-3.5 flex items-center justify-between">
                      <Link
                        href={detailUrl}
                        className="text-xs font-semibold text-maroon hover:underline"
                      >
                        View specifications →
                      </Link>

                      <button
                        type="button"
                        onClick={() => setSelectedProductForQuote(product)}
                        className="cursor-pointer rounded-full bg-maroon px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon"
                      >
                        Request quote
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="mt-8 flex justify-center gap-1.5">
          {scrollSnaps.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => scrollTo(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`size-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                index === selectedIndex
                  ? "w-8 bg-maroon"
                  : "bg-line hover:bg-muted/50"
              }`}
            />
          ))}
        </div>

        {/* Quote Modal */}
        <QuoteModal
          product={selectedProductForQuote}
          isOpen={Boolean(selectedProductForQuote)}
          onClose={() => setSelectedProductForQuote(null)}
        />
      </Container>
    </section>
  );
}
