import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import FeatureStrip from "../components/common/FeatureStrip";
import LoadingState from "../components/common/LoadingState";
import ProductCard from "../components/common/ProductCard";
import SectionHeader from "../components/common/SectionHeader";
import { useLanguage } from "../context/LanguageContext";
import { useCategories } from "../hooks/useCategories";
import { useProducts } from "../hooks/useProducts";
import { formatCategoryLabel } from "../utils/productHelpers";


export default function Home() {
  const heroRef = useRef(null);
  const [visibleProductCount, setVisibleProductCount] = useState(4);
  const { products, loading, error, source } = useProducts();
  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useCategories();
  const { t } = useLanguage();
  const featuredProducts = products.slice(0, visibleProductCount);
  const categoryCards = categories.map((category) => ({
    ...category,
    image: products.find((product) => product.category === category.slug)?.image || "",
  }));
  const categoriesPerPage = 4;
  const [categoryPage, setCategoryPage] = useState(1);
  const [categoryDirection, setCategoryDirection] = useState(1);
  const totalCategoryPages = Math.max(1, Math.ceil(categoryCards.length / categoriesPerPage));
  const visibleCategoryCards = categoryCards.slice(
    (categoryPage - 1) * categoriesPerPage,
    categoryPage * categoriesPerPage,
  );
  const hasMoreProducts = visibleProductCount < products.length;
  const hasPrevCategoryPage = categoryPage > 1;
  const hasNextCategoryPage = categoryPage < totalCategoryPages;

  useEffect(() => {
    setVisibleProductCount(4);
  }, [products.length]);

  useEffect(() => {
    setCategoryPage(1);
  }, [categoryCards.length]);

  useEffect(() => {
    if (totalCategoryPages <= 1) return undefined;

    const autoSlideTimer = window.setInterval(() => {
      setCategoryDirection(1);
      setCategoryPage((currentPage) => (currentPage >= totalCategoryPages ? 1 : currentPage + 1));
    }, 2800);

    return () => window.clearInterval(autoSlideTimer);
  }, [totalCategoryPages]);

  useEffect(() => {
    document.title = "Shopper Premium Store | Luxury Fashion, Beauty & Lifestyle";

    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Discover premium fashion, beauty, accessories, and lifestyle essentials with secure checkout, curated collections, and fast delivery.",
      );
    }
  }, []);

  const handleShowMoreProducts = () => {
    setVisibleProductCount((currentCount) => currentCount + 4);
  };
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const filter = useTransform(scrollYProgress, [0, 0.55], ["blur(0px)", "blur(12px)"]);
  const heroTextY = useTransform(scrollYProgress, [0, 0.45], ["0px", "-160px"]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.32, 0.45], [1, 0.35, 0]);
  const headingBlur = useTransform(scrollYProgress, [0, 0.45], ["blur(0px)", "blur(10px)"]);
  const headingScale = useTransform(scrollYProgress, [0, 0.45], [1, 1.08]);

  return (
    <div className="pb-16">
      <section ref={heroRef} className="relative isolate min-h-screen overflow-hidden">
        <motion.div
          className="absolute inset-0"
          style={{ filter }}
        >
          <img
            src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&q=80"
            alt="Luxury fashion and lifestyle collection showcase"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-[center_10%]"
          />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,14,18,0.52)_0%,rgba(12,20,26,0.46)_34%,rgba(24,20,17,0.6)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.18),transparent_28%),radial-gradient(circle_at_80%_18%,rgba(0,0,0,0.18),transparent_24%)]" />

        <motion.div
          className="content-shell relative z-10 flex min-h-screen items-center justify-center py-16"
          style={{ y: heroTextY, opacity: heroTextOpacity }}
        >
          <div className="mx-auto flex max-w-5xl flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12">
            <p className="rounded-full border border-white/40 bg-white/20 px-5 py-2 text-xs font-semibold uppercase tracking-[0.32em] text-white sm:text-sm">
              {t("heroTag", "New Arrivals 2026")}
            </p>
            <motion.h1
              className="mt-6 max-w-4xl font-sans text-4xl font-extrabold leading-[1.02] text-white sm:text-5xl lg:text-6xl"
              style={{
                filter: headingBlur,
                scale: headingScale,
                transformOrigin: "center center",
              }}
            >
              {t("heroTitle", "Premium fashion, beauty and lifestyle essentials in one destination.")}
            </motion.h1>

            <p className="mt-6 max-w-3xl text-base leading-8 text-stone-100 sm:text-lg">
              {t(
                "heroDesc",
                "Discover curated collections, authentic products, secure checkout, and fast delivery crafted for a modern premium shopping experience.",
              )}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-xs font-medium uppercase tracking-[0.14em] text-white/90 sm:text-sm">
              <span className="rounded-full border border-white/35 bg-white/10 px-4 py-2">
                {t("trustPayments", "Trusted Payments")}
              </span>
              <span className="rounded-full border border-white/35 bg-white/10 px-4 py-2">
                {t("trustCollections", "Curated Collections")}
              </span>
              <span className="rounded-full border border-white/35 bg-white/10 px-4 py-2">
                {t("trustShipping", "Fast Shipping")}
              </span>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/shop"
                aria-label="Shop premium products now"
                className="inline-flex min-w-[180px] items-center justify-center rounded-[10px] bg-[#f2a317] px-8 py-4 text-base font-semibold text-[#111111] transition hover:bg-[#ffc14f]"
              >
                {t("shopNow", "Shop Now")}
              </Link>
              <Link
                to="/shop"
                aria-label="Browse the full premium collection"
                className="inline-flex min-w-[180px] items-center justify-center rounded-[10px] border border-white/55 bg-white/10 px-8 py-4 text-base font-semibold text-white transition hover:border-white hover:bg-white/20"
              >
                {t("browseCollection", "Browse Collection")}
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="pt-8 pb-10 sm:pt-10">
        <div className="content-shell">
          <FeatureStrip />
        </div>
      </section>

      <section id="categories" className="section-space">
            <div className="content-shell">
          <SectionHeader
            eyebrow={t("navCategories", "Categories")}
            title={t("browseCategoriesTitle", "Browse all product categories")}
            // description="Loaded from the DummyJSON categories endpoint so every category in the catalog is available from the storefront."
          />

          {categoriesLoading ? <LoadingState label="Loading categories..." /> : null}

          {categoriesError ? (
            <div className="rounded-[28px] border border-dashed border-stone-300 bg-white/70 px-6 py-12 text-center text-stone-600">
              {categoriesError}
            </div>
          ) : null}

          {!categoriesLoading && !categoriesError ? (
            <>
              <div className="relative overflow-hidden">
                <AnimatePresence mode="wait" custom={categoryDirection}>
                  <motion.div
                    key={categoryPage}
                    custom={categoryDirection}
                    initial={{ opacity: 0, x: categoryDirection > 0 ? 120 : -120 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: categoryDirection > 0 ? -120 : 120 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                    className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  >
                    {visibleCategoryCards.map((category) => (
                      <Link
                        key={category.slug}
                        to={`/shop?category=${encodeURIComponent(category.slug)}`}
                        className="premium-card group relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-ink via-forest to-orange-300 opacity-95" />
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="absolute inset-0 h-full w-full object-cover opacity-20 transition duration-500 group-hover:scale-105 group-hover:opacity-30"
                          />
                        ) : null}
                        <div className="relative flex min-h-[220px] flex-col justify-end p-6 text-pearl">
                          {/* <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sand">
                            DummyJSON Category
                          </p> */}
                          <h3 className="mt-3 text-3xl font-semibold">
                            {category.name || formatCategoryLabel(category.slug)}
                          </h3>
                          <p className="mt-2 text-sm leading-7 text-stone-200">
                            Explore the full {formatCategoryLabel(category.slug).toLowerCase()} collection.
                          </p>
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-8 flex flex-col items-center gap-4">
                <p className="text-sm text-stone-500">
                  {t("showing", "Showing")} {visibleCategoryCards.length} of {categoryCards.length} {t("categories", "categories")}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryDirection(-1);
                      setCategoryPage((page) => Math.max(1, page - 1));
                    }}
                    disabled={!hasPrevCategoryPage}
                    className={`pill-button bg-ink text-pearl hover:bg-[#f2a317] ${
                      !hasPrevCategoryPage ? "cursor-not-allowed opacity-50 hover:bg-ink" : ""
                    }`}
                  >
                    Previous
                  </button>
                  <span className="text-sm text-stone-600">
                    Page {categoryPage} of {totalCategoryPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryDirection(1);
                      setCategoryPage((page) => Math.min(totalCategoryPages, page + 1));
                    }}
                    disabled={!hasNextCategoryPage}
                    className={`pill-button bg-ink text-pearl hover:bg-[#f2a317] ${
                      !hasNextCategoryPage ? "cursor-not-allowed opacity-50 hover:bg-ink" : ""
                    }`}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </section>

      <section className="section-space">
        <div className="content-shell">
          <SectionHeader
            eyebrow="Featured"
            title="Best sellers our customers keep coming back for"
            // description={`Loaded from ${source || "the product API"} so the storefront can work with a dummy JSON source or a live API.`}
          />

          {loading ? <LoadingState label="Loading featured products..." /> : null}

          {error ? (
            <div className="rounded-[28px] border border-dashed border-stone-300 bg-white/70 px-6 py-12 text-center text-stone-600">
              {error}
            </div>
          ) : null}

          {!loading && !error ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-4">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <div className="mt-8 flex flex-col items-center gap-4">
                <p className="text-sm text-stone-500">
                  Showing {featuredProducts.length} of {products.length} products
                </p>

                {hasMoreProducts ? (
                  <button
                    type="button"
                    onClick={handleShowMoreProducts}
                    className="pill-button bg-ink text-pearl hover:bg-[#f2a317]"
                  >
                    See All
                  </button>
                ) : (
                  <Link
                    to="/shop"
                    className="pill-button border border-stone-300 bg-white text-ink hover:border-[#f2a317] hover:text-[#f2a317]"
                  >
                    Go to Shop
                  </Link>
                )}
              </div>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}
