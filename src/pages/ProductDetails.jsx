import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingState from "../components/common/LoadingState";
import { HeartIcon, MinusIcon, PlusIcon, StarIcon } from "../components/common/Icons";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { showSuccessToast, showErrorToast } from "../utils/swalToast";
import { useProduct } from "../hooks/useProducts";
import { formatCurrency } from "../utils/formatCurrency";
import { colorSwatches, formatCategoryLabel } from "../utils/productHelpers";
import { useLanguage } from "../context/LanguageContext";

export default function ProductDetails() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { product, loading, error } = useProduct(id);
  const [quantity, setQuantity] = useState(1);

  if (loading) {
    return (
      <div className="content-shell section-space">
        <LoadingState label="Loading product details..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="content-shell section-space">
        <div className="glass-panel px-6 py-14 text-center">
          <h1 className="text-4xl font-semibold text-ink">{t("productNotAvailable", "Product not available")}</h1>
          <p className="mt-4 text-sm leading-7 text-stone-500">{error}</p>
          <Link to="/shop" className="pill-button mt-8 bg-ink text-pearl hover:bg-bronze">
            {t("shopEyebrow", "Shop")}
          </Link>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (direction) => {
    setQuantity((currentQuantity) =>
      direction === "increase" ? currentQuantity + 1 : Math.max(1, currentQuantity - 1),
    );
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    showSuccessToast(`${product.title} added to cart!`);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("shopper-mobile-action", {
        detail: { type: "cart" },
      }));
    }
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    showSuccessToast(`${product.title} added to cart!`);
    navigate("/checkout");

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("shopper-mobile-action", {
        detail: { type: "cart" },
      }));
    }
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product);
    isWishlisted ? showErrorToast(`${product.title} removed from wishlist`) : showSuccessToast(`${product.title} saved to wishlist!`);


    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("shopper-mobile-action", {
        detail: { type: "wishlist" },
      }));
    }
  };

  const isWishlisted = isInWishlist(product.id);
  const rating = Math.round(product.rating?.rate || 0);
  const swatch = colorSwatches[product.accentColor];

  return (
    <div className="section-space">
      <div className="content-shell">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-stone-500">
          <Link to="/" className="transition hover:text-bronze">
            {t("navHome", "Home")}
          </Link>
          <span>/</span>
          <Link to="/shop" className="transition hover:text-bronze">
            {t("navShop", "Shop")}
          </Link>
          <span>/</span>
          <span className="text-ink">{product.title}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="glass-panel flex items-center justify-center p-8 sm:p-12">
            <img
              src={product.image}
              alt={product.title}
              className="max-h-[460px] w-full object-contain"
            />
          </div>

          <div className="glass-panel p-8 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
              Product Details
            </p>
            <h1 className="mt-4 text-4xl font-semibold text-ink sm:text-5xl">
              {product.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <p className="text-3xl font-bold text-ink">{formatCurrency(product.price)}</p>
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, index) => (
                  <StarIcon key={index} filled={index < rating} />
                ))}
                <span className="ml-2 text-sm text-stone-500">
                  {product.rating?.rate || 0} ({product.rating?.count || 0} reviews)
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <span
                className={`h-4 w-4 rounded-full ${swatch.className}`}
                style={{ backgroundColor: swatch.hex }}
              />
              <span className="text-sm font-medium text-stone-600">
                Accent color: {product.accentColor}
              </span>
            </div>

            <p className="mt-6 text-base leading-8 text-stone-600">{product.description}</p>

            <div className="mt-6 rounded-3xl bg-pearl p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-stone-400">
                Category
              </p>
              <p className="mt-2 text-lg font-semibold text-ink">
                {formatCategoryLabel(product.category)}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full border border-stone-200 bg-white">
                <button
                  type="button"
                  onClick={() => handleQuantityChange("decrease")}
                  className="rounded-full p-3 text-ink transition hover:text-bronze"
                  aria-label="Decrease quantity"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span className="w-12 px-2 text-center text-sm font-semibold text-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => handleQuantityChange("increase")}
                  className="rounded-full p-3 text-ink transition hover:text-bronze"
                  aria-label="Increase quantity"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="pill-button bg-ink text-pearl hover:bg-bronze"
              >
                {t("addToCart", "Add to Cart")}
              </button>

              <button
                type="button"
                onClick={handleWishlistToggle}
                className={`pill-button border border-stone-300 bg-white text-ink hover:border-bronze hover:text-bronze ${
                  isWishlisted ? "bg-rose-50 text-rose-600 hover:bg-rose-100" : ""
                }`}
              >
                <HeartIcon className="mr-2 inline-block h-4 w-4 align-middle" />
                {isWishlisted ? t("remove", "Remove") : t("wishlistEyebrow", "Wishlist")}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="pill-button border border-stone-300 bg-white text-ink hover:border-bronze hover:text-bronze"
              >
                {t("proceedCheckout", "Proceed to Checkout")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
