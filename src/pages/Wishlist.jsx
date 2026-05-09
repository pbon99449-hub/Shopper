import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { showSuccessToast, showErrorToast } from "../utils/swalToast";
import SectionHeader from "../components/common/SectionHeader";
import { formatCategoryLabel } from "../utils/productHelpers";
import { formatCurrency } from "../utils/formatCurrency";
import { useLanguage } from "../context/LanguageContext";

export default function Wishlist() {
  const { t } = useLanguage();
  const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  return (
    <div className="section-space">
      <div className="content-shell">
        <SectionHeader
          eyebrow={t("wishlistEyebrow", "Wishlist")}
          title={t("yourSavedProducts", "Your saved products")}
          description="Keep your favorite finds ready to revisit, share, or add to cart when you're ready."
        />

        {wishlistItems.length === 0 ? (
          <div className="glass-panel px-6 py-16 text-center">
            <h2 className="text-3xl font-semibold text-ink">{t("wishlistEmpty", "Your wishlist is empty")}</h2>
            <p className="mt-4 text-sm leading-7 text-stone-500">
              Save products as you browse and return here later to review them.
            </p>
            <Link
              to="/shop"
              className="pill-button mt-8 bg-ink text-pearl hover:bg-bronze"
            >
              {t("browseProducts", "Browse Products")}
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-col gap-3 rounded-[28px] border border-stone-200 bg-white/70 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-bronze">
                  {t("savedForLater", "Saved for later")}
                </p>
                <p className="mt-2 text-sm text-stone-500">
                  {wishlistItems.length} product{wishlistItems.length === 1 ? "" : "s"} in your wishlist.
                </p>
              </div>
              <button
                type="button"
                onClick={clearWishlist}
                className="pill-button border border-stone-300 bg-white text-ink hover:border-bronze hover:text-bronze"
              >
                {t("clearWishlist", "Clear Wishlist")}
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {wishlistItems.map((product) => (
                <div key={product.id} className="premium-card overflow-hidden">
                  <Link to={`/product/${product.id}`} className="block overflow-hidden">
                    <div className="relative bg-pearl p-6">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="mx-auto h-56 w-full object-contain"
                      />
                    </div>
                  </Link>

                  <div className="space-y-4 p-6">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-bronze">
                        {formatCategoryLabel(product.category)}
                      </p>
                      <h3 className="text-xl font-semibold text-ink">{product.title}</h3>
                      <p className="text-sm leading-7 text-stone-500">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xl font-bold text-ink">{formatCurrency(product.price)}</p>
                        <p className="text-sm text-stone-400 line-through">
                          {formatCurrency(product.price * 1.22)}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product);
                            showSuccessToast(`${product.title} added to cart!`);
                          }}
                          className="pill-button bg-ink px-5 py-2.5 text-pearl hover:bg-bronze"
                        >
                          {t("addToCart", "Add to Cart")}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeFromWishlist(product.id);
                            showErrorToast(`${product.title} removed from wishlist`);
                          }}
                          className="pill-button border border-stone-300 bg-white px-5 py-2.5 text-ink hover:border-bronze hover:text-bronze"

                        >
                          {t("remove", "Remove")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
