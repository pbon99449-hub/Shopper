import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useLanguage } from "../../context/LanguageContext";
import { CartIcon, HeartIcon, UserIcon } from "../common/Icons";
import { contactMethods } from "../../data/siteContent";

export default function Footer() {
  const { t } = useLanguage();
  const { cartCount } = useCart();
  const localizedQuickLinks = [
    { label: t("navHome", "Home"), to: "/" },
    { label: t("navShop", "Shop"), to: "/shop" },
    { label: t("navCart", "Cart"), to: "/cart" },
    { label: t("checkout", "Checkout"), to: "/checkout" },
    { label: t("navBlog", "Blog"), to: "/blog" },
    { label: t("navContact", "Contact"), to: "/contact" },
  ];
  return (
    <footer id="footer" className="border-t border-white/60 bg-ink text-pearl">
      <div className="content-shell py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr_1fr]">
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <img 
                src="/footerlogo.png" 
                alt="Shopper" 
                className="h-12 w-auto object-contain sm:h-14" 
              />
            </Link>
            <h2 className="text-4xl font-semibold">{t("modernLuxuryCart", "Modern luxury for every cart.")}</h2>
            <p className="max-w-xl text-sm leading-7 text-stone-300">
              Shop premium fashion, cutting-edge tech, and stylish accessories with seamless browsing, quick checkout, and exceptional presentation.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">{t("quickLinks", "Quick Links")}</h3>
            <div className="mt-4 grid gap-3 text-sm text-stone-300">
              {localizedQuickLinks.map((link) => (
                <Link key={link.label} to={link.to} className="transition hover:text-white">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold">{t("footerContact", "Contact")}</h3>
            <div className="mt-4 space-y-3 text-sm leading-7 text-stone-300">
              {contactMethods.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    className="block transition hover:text-white"
                  >
                    {item.value}
                  </a>
                ) : (
                  <p key={item.label} className="text-stone-400">
                    {item.value}
                  </p>
                ),
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2024 Shopper. {t("modernLuxuryCart", "Modern luxury for every cart.")}</p>
           <p>Premium selection. Fast delivery. Satisfaction guaranteed.</p>
        </div>

        <div className="flex items-center justify-center space-x-8 py-6 xl:hidden">
          <Link to="/wishlist" className="relative p-3 transition hover:text-[#f2a317]">
            <HeartIcon className="h-6 w-6 text-pearl" />
          </Link>
          <Link to="/cart" className="relative p-3 transition hover:text-[#f2a317]">
            <CartIcon className="h-6 w-6 text-pearl" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#f2a317] text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <Link to="/login" className="p-3 transition hover:text-[#f2a317]">
            <UserIcon className="h-6 w-6 text-pearl" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
