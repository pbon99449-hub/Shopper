import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { showSuccessToast, showErrorToast } from "../../utils/swalToast";
import { formatCurrency } from "../../utils/formatCurrency";
import { colorSwatches, formatCategoryLabel } from "../../utils/productHelpers";
import { useLanguage } from "../../context/LanguageContext";
import { HeartIcon, StarIcon } from "./Icons";

export default function ProductCard({ product }) {
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const rating = Math.round(product.rating?.rate || 0);
  const compareAtPrice = product.price * 1.22;
  const swatch = colorSwatches[product.accentColor];
  const isSaved = isInWishlist(product.id);

  const handleWishlistClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleWishlist(product);
    isSaved ? showErrorToast(`${product.title} removed from wishlist`) : showSuccessToast(`${product.title} saved to wishlist!`);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("shopper-mobile-action", {
        detail: { type: "wishlist" },
      }));
    }
  };

  const handleAddToCart = (event) => {
    event.preventDefault();
    addToCart(product);
    showSuccessToast(`${product.title} added to cart!`);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("shopper-mobile-action", {
        detail: { type: "cart" },
      }));
    }
  };

  return (
    <Link to={`/product/${product.id}`} className="premium-card group block overflow-hidden">
      <div className="relative bg-pearl p-6">
        <button
          type="button"
          onClick={handleWishlistClick}
          className={`absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-soft transition hover:bg-bronze hover:text-pearl ${
            isSaved ? "text-rose-500" : ""
          }`}
          aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
        >
          <HeartIcon className="h-4 w-4" />
        </button>

        <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink shadow-soft">
          <span
            className={`h-2.5 w-2.5 rounded-full ${swatch.className}`}
            style={{ backgroundColor: swatch.hex }}
          />
          {product.accentColor}
        </div>
        <img
          src={product.image}
          alt={product.title}
          className="mx-auto h-56 w-full object-contain transition duration-300 group-hover:scale-105"
        />
      </div>

      <div className="space-y-4 p-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-bronze">
            {formatCategoryLabel(product.category)}
          </p>
          <h3 className="min-h-[3.5rem] text-xl font-semibold text-ink">{product.title}</h3>
          <div className="flex items-center gap-1 text-amber-400">
            {Array.from({ length: 5 }).map((_, index) => (
              <StarIcon key={index} filled={index < rating} />
            ))}
            <span className="ml-2 text-sm text-stone-500">
              {product.rating?.rate || 0} / 5
            </span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xl font-bold text-ink">{formatCurrency(product.price)}</p>
            <p className="text-sm text-stone-400 line-through">
              {formatCurrency(compareAtPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="pill-button bg-ink px-5 py-2.5 text-pearl hover:bg-bronze"
          >
            {t("addToCart", "Add to Cart")}
          </button>
        </div>
      </div>
    </Link>
  );
}
