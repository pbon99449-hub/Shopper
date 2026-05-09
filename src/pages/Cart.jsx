import { Link } from "react-router-dom";
import { MinusIcon, PlusIcon, TrashIcon } from "../components/common/Icons";
import { useCart } from "../context/CartContext";
import { showSuccessToast, showErrorToast } from "../utils/swalToast";
import { formatCurrency } from "../utils/formatCurrency";
import { formatCategoryLabel } from "../utils/productHelpers";
import { useLanguage } from "../context/LanguageContext";

export default function Cart() {
  const { t } = useLanguage();
  const {
    cartItems,
    subtotal,
    shipping,
    tax,
    total,
    updateQuantity,
    removeFromCart,
    freeShippingLimit,
  } = useCart();

  if (!cartItems.length) {
    return (
      <div className="content-shell section-space">
        <div className="glass-panel px-6 py-14 text-center">
          <h1 className="text-4xl font-semibold text-ink">{t("yourCartEmpty", "Your cart is empty")}</h1>
          <p className="mt-4 text-sm leading-7 text-stone-500">
            Explore the collection and add a few premium picks to get started.
          </p>
          <Link to="/shop" className="pill-button mt-8 bg-ink text-pearl hover:bg-bronze">
            {t("continueShopping", "Continue Shopping")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-space">
      <div className="content-shell">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
            {t("shoppingCart", "Shopping Cart")}
          </p>
          <h1 className="mt-3 text-5xl font-semibold text-ink">{t("reviewOrder", "Review your order")}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-500">
            Update quantities, review totals, and head to checkout when everything feels right.
          </p>
        </div>

        <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-4">
            {cartItems.map((item) => (
              <article
                key={item.id}
                className="glass-panel grid gap-6 p-5 sm:grid-cols-[120px_1fr_auto]"
              >
                <div className="rounded-[24px] bg-pearl p-4">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-24 w-full object-contain"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-bronze">
                    {formatCategoryLabel(item.category)}
                  </p>
                  <Link
                    to={`/product/${item.id}`}
                    className="mt-2 block text-2xl font-semibold text-ink transition hover:text-bronze"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-3 text-sm font-medium text-stone-500">
                    {formatCurrency(item.price)} each
                  </p>
                </div>

                <div className="flex flex-col items-start gap-4 sm:items-end">
                  <div className="flex items-center rounded-full border border-stone-200 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="rounded-full p-3 text-ink transition hover:text-bronze"
                      aria-label="Decrease quantity"
                    >
                      <MinusIcon className="h-4 w-4" />
                    </button>
                    <span className="w-12 px-2 text-center text-sm font-semibold text-ink">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="rounded-full p-3 text-ink transition hover:text-bronze"
                      aria-label="Increase quantity"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-lg font-bold text-ink">
                    {formatCurrency(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      removeFromCart(item.id);
                      showErrorToast(`${item.title} removed from cart`);
                    }}

                    className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-red-500"
                  >
                    <TrashIcon className="h-4 w-4" />
                    {t("remove", "Remove")}
                  </button>
                </div>
              </article>
            ))}
          </section>

          <aside className="glass-panel h-fit p-6 sm:p-8">
            <h2 className="text-3xl font-semibold text-ink">{t("orderSummary", "Order Summary")}</h2>
            <div className="mt-6 space-y-4 text-sm text-stone-600">
              <div className="flex items-center justify-between">
                <span>{t("subtotal", "Subtotal")}</span>
                <span className="font-semibold text-ink">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>{t("shipping", "Shipping")}</span>
                <span className="font-semibold text-ink">{formatCurrency(shipping)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>{t("tax", "Tax")}</span>
                <span className="font-semibold text-ink">{formatCurrency(tax)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-stone-200 pt-4 text-base">
                <span className="font-semibold text-ink">{t("total", "Total")}</span>
                <span className="text-xl font-bold text-ink">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="mt-6 rounded-3xl bg-pearl p-5 text-sm leading-7 text-stone-500">
              Spend {formatCurrency(Math.max(0, freeShippingLimit - subtotal))} more to unlock
              free shipping on premium delivery.
            </div>

            <div className="mt-6 grid gap-3">
              <Link to="/checkout" className="pill-button w-full bg-ink text-pearl hover:bg-bronze">
                {t("proceedCheckout", "Proceed to Checkout")}
              </Link>
              <Link
                to="/shop"
                className="pill-button w-full border border-stone-300 bg-white text-ink hover:border-bronze hover:text-bronze"
              >
                {t("continueShopping", "Continue Shopping")}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
