import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import LoadingState from "../components/common/LoadingState";
import ProductCard from "../components/common/ProductCard";
import SectionHeader from "../components/common/SectionHeader";
import { SearchIcon } from "../components/common/Icons";
import { useLanguage } from "../context/LanguageContext";
import { useCategories } from "../hooks/useCategories";
import { useProducts } from "../hooks/useProducts";
import {
  colorOptions,
  colorSwatches,
  formatCategoryLabel,
  matchesPriceRange,
  priceRanges,
} from "../utils/productHelpers";

export default function Shop() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const categoryQuery = searchParams.get("category") || "all";
  const { categories: categoryItems } = useCategories();
  const dealsQuery = searchParams.get("deals") || "";
  const parsedLimit = Number(searchParams.get("limit"));
  const parsedSkip = Number(searchParams.get("skip"));
  const selectedCategory = categoryQuery;
  const selectedLimit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 10;
  const selectedSkip = Number.isFinite(parsedSkip) && parsedSkip >= 0 ? parsedSkip : 0;
  const [visibleCategoryCount, setVisibleCategoryCount] = useState(7);
  const {
    products: pagedProducts,
    loading: pagedLoading,
    error: pagedError,
    source: pagedSource,
    total,
  } = useProducts({
    searchQuery,
    category: selectedCategory === "all" ? "" : selectedCategory,
    limit: selectedLimit,
    skip: selectedSkip,
    select: ["title", "price", "category", "thumbnail", "rating", "stock", "description"],
  });
  const [selectedPrice, setSelectedPrice] = useState(dealsQuery === "true" ? "50-100" : "all");
  const [selectedColor, setSelectedColor] = useState("all");
  const [searchTerm, setSearchTerm] = useState(searchQuery);

  useEffect(() => {
    setSelectedPrice(dealsQuery === "true" ? "50-100" : "all");
    setSearchTerm(searchQuery);
  }, [dealsQuery, searchQuery]);

  const categories = ["all", ...categoryItems.map((category) => category.slug)];
  const categoryLabelMap = categoryItems.reduce((labels, category) => {
    labels[category.slug] = category.name;
    return labels;
  }, {});
  const visibleCategories = categories.slice(0, visibleCategoryCount);
  const hasMoreCategories = visibleCategoryCount < categories.length;

  useEffect(() => {
    setVisibleCategoryCount(7);
  }, [categories.length]);

  const filteredProducts = pagedProducts.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    const matchesColor = selectedColor === "all" || product.accentColor === selectedColor;

    return (
      matchesCategory &&
      matchesColor &&
      matchesPriceRange(product.price, selectedPrice)
    );
  });

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const nextParams = new URLSearchParams(searchParams);
    const trimmedSearch = searchTerm.trim();

    if (trimmedSearch) {
      nextParams.set("search", trimmedSearch);
    } else {
      nextParams.delete("search");
    }

    nextParams.set("limit", String(selectedLimit));
    nextParams.set("skip", "0");
    setSearchParams(nextParams);
  };

  const handleCategoryChange = (category) => {
    const nextParams = new URLSearchParams(searchParams);

    if (category === "all") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", category);
    }

    nextParams.set("limit", String(selectedLimit));
    nextParams.set("skip", "0");
    setSearchParams(nextParams);
  };

  const handleLimitChange = (limitValue) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("limit", String(limitValue));
    nextParams.set("skip", "0");
    setSearchParams(nextParams);
  };

  const handlePageChange = (direction) => {
    const nextParams = new URLSearchParams(searchParams);
    const nextSkip =
      direction === "next"
        ? selectedSkip + selectedLimit
        : Math.max(0, selectedSkip - selectedLimit);

    nextParams.set("limit", String(selectedLimit));
    nextParams.set("skip", String(nextSkip));
    setSearchParams(nextParams);
  };

  const resetFilters = () => {
    setSelectedPrice("all");
    setSelectedColor("all");
    setSearchTerm("");
    setSearchParams({});
  };

  const hasPreviousPage = selectedSkip > 0;
  const hasNextPage = selectedSkip + selectedLimit < total;

  return (
    <div className="section-space">
      <div className="content-shell">
        <SectionHeader
          eyebrow={t("shopEyebrow", "Shop")}
          title={t("shopTitle", "Curated products, styled like a premium storefront")}
          // description="Browse DummyJSON products with live search, category filtering, and API pagination powered by limit and skip."
        />

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="glass-panel h-fit p-6 lg:sticky lg:top-24 self-start">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-bronze/10 p-3 text-bronze">
                <SearchIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-ink">{t("filterProducts", "Filter Products")}</h2>
                <p className="text-sm text-stone-500">{t("refineCollection", "Refine the collection")}</p>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <label className="mb-3 block text-sm font-semibold text-ink">{t("search", "Search")}</label>
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder={t("navSearchPlaceholder", "Search products...")}
                    className="input-field"
                  />
                  <button
                    type="submit"
                    className="pill-button shrink-0 bg-ink px-5 text-pearl hover:bg-bronze"
                  >
                    {t("search", "Search")}
                  </button>
                </form>
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold text-ink">{t("category", "Category")}</p>
                <div className="grid gap-2">
                  {visibleCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryChange(category)}
className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                        selectedCategory === category
                          ? "border-orange-500 bg-orange-500/10 text-orange-500"
                          : "border-stone-200 bg-white text-stone-600 hover:border-orange-400/40 hover:text-orange-500"
                      }`}
                    >
                      {category === "all"
                        ? t("allCategories", "All Categories")
                        : categoryLabelMap[category] || formatCategoryLabel(category)}
                    </button>
                  ))}
                </div>
                {hasMoreCategories ? (
                  <button
                    type="button"
                    onClick={() => setVisibleCategoryCount((count) => Math.min(categories.length, count + 5))}
                    className="mt-3 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-center text-ink transition hover:border-bronze hover:text-bronze"
                  >
                    {t("seeAll", "See All")}
                  </button>
                ) : null}
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold text-ink">{t("price", "Price")}</p>
                <div className="grid gap-2">
                  {priceRanges.map((range) => (
                    <button
                      key={range.value}
                      type="button"
                      onClick={() => setSelectedPrice(range.value)}
                      className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                        selectedPrice === range.value
                          ? "border-bronze bg-bronze/10 text-bronze"
                          : "border-stone-200 bg-white text-stone-600 hover:border-bronze/40"
                      }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                {/* <p className="mb-3 text-sm font-semibold text-ink">API Limit</p> */}
                <div className="grid grid-cols-3 gap-3 hidden">
                  {[100,].map((limitValue) => (
                    <button
                      key={limitValue}
                      type="button"
                      onClick={() => handleLimitChange(limitValue)}
                      className={`hidden rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                        selectedLimit === limitValue
                          ? "border-bronze bg-bronze/10 text-bronze"
                          : "border-stone-200 bg-white text-stone-600 hover:border-bronze/40"
                      }`}
                    >
                      {limitValue}
                    </button>
                  ))}
                </div>
                {/* <p className="mt-3 text-xs leading-6 text-stone-400">
                  Using `limit={selectedLimit}&skip={selectedSkip}`
                </p> */}
              </div>

              {/* <div>
                <p className="mb-3 text-sm font-semibold text-ink">Color</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedColor("all")}
                    className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      selectedColor === "all"
                        ? "border-bronze bg-bronze/10 text-bronze"
                        : "border-stone-200 bg-white text-stone-600 hover:border-bronze/40"
                    }`}
                  >
                    All
                  </button>

                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                        selectedColor === color
                          ? "border-bronze bg-bronze/10 text-bronze"
                          : "border-stone-200 bg-white text-stone-600 hover:border-bronze/40"
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full ${colorSwatches[color].className}`}
                        style={{ backgroundColor: colorSwatches[color].hex }}
                      />
                      {color}
                    </button>
                  ))}
                </div>
              </div> */}

              <button
                type="button"
                onClick={resetFilters}
                className="pill-button w-full border border-stone-300 bg-white text-ink hover:border-bronze hover:text-bronze"
              >
                {t("resetFilters", "Reset Filters")}
              </button>
            </div>
          </aside>

          <section className="space-y-6">
            <div className="glass-panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
                  {t("collectionView", "Collection View")}
                </p>
                <h2 className="mt-2 text-3xl font-semibold text-ink">
                  {filteredProducts.length} {t("productsOnPage", "products on this page")}
                </h2>
                {searchQuery ? (
                  <p className="mt-2 text-sm text-stone-500">
                    {t("searchResultsFor", "Search results for")} "{searchQuery}"
                  </p>
                ) : null}
                <p className="mt-2 text-sm text-stone-500">
                  {t("totalProducts", "Total products")}: {total}
                </p>
              </div>

              {/* <div className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-500">
                Source: {pagedSource || "Loading API..."}
              </div> */}
            </div>

            {pagedLoading ? <LoadingState label="Loading..." /> : null}

            {pagedError ? (
              <div className="rounded-[28px] border border-dashed border-stone-300 bg-white/70 px-6 py-12 text-center text-stone-600">
                {pagedError}
              </div>
            ) : null}

            {!pagedLoading && !pagedError && filteredProducts.length === 0 ? (
              <div className="glass-panel px-6 py-14 text-center">
                <h3 className="text-3xl font-semibold text-ink">{t("noProductsMatched", "No products matched")}</h3>
                <p className="mt-3 text-sm leading-7 text-stone-500">
                  {t("tryDifferentSearch", "Try a different search term or clear the filters to explore everything.")}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="pill-button mt-6 bg-ink text-pearl hover:bg-bronze"
                >
                  {t("clearFilters", "Clear Filters")}
                </button>
              </div>
            ) : null}

            {!pagedLoading && !pagedError && filteredProducts.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : null}

            {!pagedLoading && !pagedError ? (
              <div className="glass-panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                {/* <div className="text-sm leading-7 text-stone-500">
                  DummyJSON pagination example: `https://dummyjson.com/products?limit={selectedLimit}&skip={selectedSkip}&select=title,price`
                </div> */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handlePageChange("previous")}
                    disabled={!hasPreviousPage}
                    className="pill-button border border-stone-300 bg-white text-ink hover:border-bronze hover:text-bronze disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t("previous", "Previous")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePageChange("next")}
                    disabled={!hasNextPage}
                    className="pill-button bg-ink text-pearl hover:bg-bronze disabled:cursor-not-allowed disabled:bg-stone-300"
                  >
                    {t("next", "Next")}
                  </button>
                </div>
              </div>
            ) : null}

            <div className="rounded-[28px] border border-dashed border-stone-300 bg-white/60 px-6 py-5 text-sm text-stone-500">
              {t("needInspiration", "Need inspiration? Jump back to the")}{" "}
              <Link to="/" className="font-semibold text-bronze">
                {t("homePage", "home page")}
              </Link>{" "}
              for featured edits and seasonal banners.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
