import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import { confirmOrder } from "../services/orderApi";
import { formatCurrency } from "../utils/formatCurrency";

const paymentMethods = [
  { value: "cod", label: "Cash on Delivery" },
];


function createInitialBillingDetails(currentUser) {
  return {
    fullName: currentUser?.fullName || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    address: "",
    city: "",
    country: "",
    zipCode: "",
  };
}

export default function Checkout() {
  const { t } = useLanguage();
  const { currentUser } = useAuth();
  const { cartItems, subtotal, shipping, tax, total, clearCart } = useCart();
  const [billingDetails, setBillingDetails] = useState(() =>
    createInitialBillingDetails(currentUser),
  );
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderTotal, setOrderTotal] = useState(0);
  const [orderId, setOrderId] = useState("");
  const [orderEmail, setOrderEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    setBillingDetails(createInitialBillingDetails(currentUser));
  }, [currentUser]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setBillingDetails((currentDetails) => ({ ...currentDetails, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!cartItems.length) {
      return;
    }

    setOrderError("");
    setIsSubmitting(true);

    const orderPayload = {
      customer: billingDetails,
      paymentMethod,
      items: cartItems.map((item) => ({
        id: item.id,
        title: item.title,
        image: item.image,
        price: item.price,
        quantity: item.quantity,
      })),
      totals: {
        subtotal,
        shipping,
        tax,
        total,
      },
    };

    try {
      const response = await confirmOrder(orderPayload);
      setOrderId(response?.orderId || "");
      setOrderEmail(billingDetails.email);
      setOrderTotal(total);
      setOrderPlaced(true);
      clearCart();
      setBillingDetails(createInitialBillingDetails(currentUser));
    } catch (error) {
      setOrderError(error.message || "Order could not be confirmed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="content-shell section-space">
        <div className="glass-panel px-6 py-14 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
            Order Confirmed
          </p>
          <h1 className="mt-4 text-5xl font-semibold text-ink">{t("thankYouShopping", "Thank you for shopping")}</h1>
          <p className="mt-4 text-sm leading-7 text-stone-500">
            Your order was placed successfully with the selected payment option.
          </p>
          {orderId ? (
            <p className="mt-3 text-sm font-semibold text-stone-600">Order ID: {orderId}</p>
          ) : null}
          {orderEmail ? (
            <p className="mt-2 text-sm text-stone-500">
              A confirmation email has been sent to {orderEmail}.
            </p>
          ) : null}
          <p className="mt-6 text-2xl font-bold text-ink">{formatCurrency(orderTotal)}</p>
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
            {t("checkout", "Checkout")}
          </p>
          <h1 className="mt-3 text-5xl font-semibold text-ink">{t("finishOrder", "Finish your order")}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-500">
            Complete the billing form, review your order summary, and choose the payment option
            that fits best.
          </p>
        </div>

        <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
          <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="fullName">
                  Full Name
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  value={billingDetails.fullName}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Alex Carter"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={billingDetails.email}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="alex@email.com"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="phone">
                  Phone
                </label>
                <input
                  id="phone"
                  name="phone"
                  value={billingDetails.phone}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="+1 555 000 0000"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="address">
                  Address
                </label>
                <input
                  id="address"
                  name="address"
                  value={billingDetails.address}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="87 Madison Street"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="city">
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  value={billingDetails.city}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="New York"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="country">
                  Country
                </label>
                <input
                  id="country"
                  name="country"
                  value={billingDetails.country}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="United States"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="zipCode">
                  ZIP Code
                </label>
                <input
                  id="zipCode"
                  name="zipCode"
                  value={billingDetails.zipCode}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="10001"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <p className="mb-3 text-sm font-semibold text-ink">{t("paymentOptions", "Payment Options")}</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {paymentMethods.map((method) => (
                    <label
                      key={method.value}
                      className={`cursor-pointer rounded-3xl border px-4 py-4 text-sm font-semibold transition ${
                        paymentMethod === method.value
                          ? "border-bronze bg-bronze/10 text-bronze"
                          : "border-stone-200 bg-white text-stone-600"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={paymentMethod === method.value}
                        onChange={(event) => setPaymentMethod(event.target.value)}
                        className="sr-only"
                      />
                      {method.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {orderError ? (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {orderError}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={!cartItems.length || isSubmitting}
              className="pill-button mt-8 w-full bg-ink text-pearl hover:bg-bronze disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              {isSubmitting ? "Processing order..." : t("placeOrder", "Place Order")}
            </button>
          </form>

          <aside className="glass-panel h-fit p-6 sm:p-8">
            <h2 className="text-3xl font-semibold text-ink">{t("orderSummary", "Order Summary")}</h2>

            {!cartItems.length ? (
              <div className="mt-6 rounded-3xl bg-pearl px-5 py-6 text-sm leading-7 text-stone-500">
                Your cart is empty. Add products before completing checkout.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-3xl bg-pearl px-4 py-4"
                  >
                    <div>
                      <p className="font-semibold text-ink">{item.title}</p>
                      <p className="text-sm text-stone-500">{t("qty", "Qty")}: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-ink">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 space-y-4 border-t border-stone-200 pt-6 text-sm text-stone-600">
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
              <div className="flex items-center justify-between text-base">
                <span className="font-semibold text-ink">{t("total", "Total")}</span>
                <span className="text-xl font-bold text-ink">{formatCurrency(total)}</span>
              </div>
            </div>

            {!cartItems.length ? (
              <Link
                to="/shop"
                className="pill-button mt-6 w-full border border-stone-300 bg-white text-ink hover:border-bronze hover:text-bronze"
              >
                {t("browseProducts", "Browse Products")}
              </Link>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
