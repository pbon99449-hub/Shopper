import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useLanguage } from "../../context/LanguageContext";
import { useWishlist } from "../../context/WishlistContext";
import {
  CartIcon,
  CloseIcon,
  GlobeIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon, 
  UserIcon,
} from "../common/Icons";

const navLinkClass = (isOverlay) => ({ isActive }) =>
  `border-b-2 pb-2 text-sm font-semibold transition ${
    isActive
      ? "border-[#f2a317] text-[#f2a317]"
      : isOverlay
        ? "border-transparent text-white/90 hover:text-[#f2a317]"
        : "border-transparent text-ink hover:text-[#f2a317]"
  }`;

function NavLinks({ isOverlay, onNavigate, isMobile = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const routeLinks = [
    { label: t("navHome", "Home"), to: "/" },
    { label: t("navShop", "Shop"), to: "/shop" },
    { label: t("navBlog", "Blog"), to: "/blog" },
    { label: t("navContact", "Contact"), to: "/contact" },
  ];
  const sectionLinks = [{ label: t("navCategories", "Categories"), sectionId: "categories" }];
  const mobileNavClass = ({ isActive }) =>
    `flex min-h-[48px] items-center justify-center rounded-2xl border px-4 text-center text-sm font-semibold tracking-wide transition ${
      isActive
        ? "border-[#f2a317] bg-[#f2a317]/10 text-[#b97900]"
        : "border-stone-200 bg-white text-ink hover:border-[#f2a317]/50 hover:text-[#f2a317]"
    }`;

  const handleSectionLink = (sectionId) => {
    onNavigate();

    if (location.pathname === "/") {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    navigate({ pathname: "/", hash: `#${sectionId}` });
  };

  return (
    <>
      {routeLinks.map((link) => (
        <NavLink
          key={link.label}
          to={link.to}
          className={isMobile ? mobileNavClass : navLinkClass(isOverlay)}
          onClick={onNavigate}
        >
          {link.label}
        </NavLink>
      ))}

      {sectionLinks.map((link) => (
        <button
          key={link.label}
          type="button"
          onClick={() => handleSectionLink(link.sectionId)}
          className={
            isMobile
              ? "flex min-h-[48px] items-center justify-center rounded-2xl border border-stone-200 bg-white px-4 text-center text-sm font-semibold tracking-wide text-ink transition hover:border-[#f2a317]/50 hover:text-[#f2a317]"
              : `border-b-2 border-transparent pb-2 text-left text-sm font-semibold transition hover:text-[#f2a317] ${
                  isOverlay ? "text-white/90" : "text-ink"
                }`
          }
        >
          {link.label}
        </button>
      ))}
    </>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { cartCount, cartItems } = useCart();
  const { wishlistCount, wishlistItems } = useWishlist();
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mobilePanel, setMobilePanel] = useState(null);
  const [mobileTrayVisible, setMobileTrayVisible] = useState(false);
  const isHomePage = location.pathname === "/";
  const isOverlayHeader = false;
  const firstName = currentUser?.fullName?.split(" ")[0] || "Account";

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleMobileAction = () => setMobileTrayVisible(true);

    window.addEventListener("shopper-mobile-action", handleMobileAction);
    return () => window.removeEventListener("shopper-mobile-action", handleMobileAction);
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmedSearch = searchTerm.trim();

    if (trimmedSearch) {
      navigate(`/shop?search=${encodeURIComponent(trimmedSearch)}`);
      return;
    }

    navigate("/shop");
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
          isOverlayHeader
            ? "border-white/10 bg-transparent"
            : "border-stone-200 bg-white/95 backdrop-blur-md"
        }`}
    >
      {!isHomePage ? (
        <div className="bg-[#151515] py-1.5 text-center text-xs font-medium text-white">
          {t("freeShippingBar", "Free Shipping for all orders over $100")}
        </div>
      ) : null}

      <div className="content-shell">
        <div className="flex items-center gap-3 py-1.5 sm:py-2">
          <Link to="/" className="flex shrink-0 items-center" aria-label="Shopper home">
            <span
              className={`flex items-center rounded-[14px] transition ${
                isOverlayHeader ? "bg-white/94 px-2 py-1 shadow-soft backdrop-blur-sm" : ""
              }`}
            >
              <img
                src="/shopper-logo-navbar.png"
                alt="Shopper"
                className="h-[44px] w-auto object-contain sm:h-[48px] lg:h-[52px]"
              />
            </span>
          </Link>

          <form
            onSubmit={handleSearchSubmit}
            className={`hidden w-full max-w-xs items-center rounded-md border px-4 py-2.5 lg:flex xl:max-w-sm ${
              isOverlayHeader
                ? "border-white/20 bg-white/10 backdrop-blur text-white"
                : "border-stone-200 bg-white"
            }`}
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t("navSearchPlaceholder", "Search products...")}
              className={`w-full bg-transparent text-sm outline-none ${
                isOverlayHeader ? "placeholder:text-white/60" : "placeholder:text-stone-400"
              }`}
            />
            <SearchIcon className={`h-5 w-5 ${isOverlayHeader ? "text-white/70" : "text-stone-500"}`} />
          </form>


          <nav className="hidden items-center gap-6 xl:flex">
            <NavLinks isOverlay={isOverlayHeader} onNavigate={() => setIsMenuOpen(false)} />
          </nav>

          <div className="ml-auto flex items-center gap-2.5">

            {isAuthenticated ? (
              <>
                <div
                  className={`hidden items-center gap-2 text-sm font-semibold lg:inline-flex ${
                    isOverlayHeader ? "text-white" : "text-ink"
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  {firstName}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`hidden text-sm font-semibold transition hover:text-[#f2a317] lg:inline-flex ${
                    isOverlayHeader ? "text-white" : "text-ink"
                  }`}
                >
                  {t("navLogout", "Logout")}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className={`hidden items-center gap-2 text-sm font-semibold transition hover:text-[#f2a317] lg:inline-flex ${
                  isOverlayHeader ? "text-white" : "text-ink"
                }`}
              >
                {t("navLoginRegister", "Login/Register")}
              </Link>
            )}

            <Link
              to="/wishlist"
              className={`relative hidden items-center gap-2 text-sm font-semibold transition hover:text-[#f2a317] lg:inline-flex ${
                isOverlayHeader ? "text-white" : "text-ink"
              }`}
              aria-label="Wishlist"
            >
              <HeartIcon className="h-4 w-4" />
              {wishlistCount ? (
                <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#f2a317] px-1 text-[11px] font-semibold text-white">
                  {wishlistCount}
                </span>
              ) : null}
            </Link>

            <Link
              to="/cart"
              className={`relative hidden items-center gap-2 text-sm font-semibold transition hover:text-[#f2a317] lg:inline-flex ${
                isOverlayHeader ? "text-white" : "text-ink"
              }`}
              aria-label="Cart"
            >
              <CartIcon className="h-4 w-4" />
              {cartCount ? (
                <span className="absolute -right-3 -top-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#f2a317] px-1 text-[11px] font-semibold text-white">
                  {cartCount}
                </span>
              ) : null}
            </Link>

            <button
              type="button"
              className={`rounded-md border p-2.5 xl:hidden ${
                isOverlayHeader
                  ? "border-white/25 bg-white/10 text-white backdrop-blur"
                  : "border-stone-200 bg-white text-ink"
              }`}
              onClick={() => setIsMenuOpen((currentState) => !currentState)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>

        </div>

        {isMenuOpen ? (
          <div className="mb-4 ml-auto mr-4 w-80 max-w-full space-y-4 rounded-[24px] border border-stone-200/80 bg-[linear-gradient(180deg,#ffffff_0%,#f8f6f2_100%)] p-4 shadow-premium xl:hidden">          

            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center rounded-full border border-stone-200 bg-pearl px-4 py-3"
            >
              <SearchIcon className="h-5 w-5 text-stone-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={t("navSearchPlaceholder", "Search products...")}
                className="w-full bg-transparent px-3 text-sm outline-none placeholder:text-stone-400"
              />
            </form>

            <nav className="grid gap-3 text-sm font-semibold">
              <NavLinks
                isOverlay={false}
                isMobile
                onNavigate={() => setIsMenuOpen(false)}
              />
            </nav>

            <div className="border-t border-stone-200 pt-4">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="rounded-3xl bg-pearl px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-400">
                      Signed in
                    </p>
                    <p className="mt-2 text-lg font-semibold text-ink">{currentUser.fullName}</p>
                    <p className="text-sm text-stone-500">{currentUser.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="pill-button w-full border border-stone-300 bg-white text-ink hover:border-[#f2a317] hover:text-[#f2a317]"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="pill-button w-full bg-ink text-pearl hover:bg-[#f2a317]"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="pill-button w-full border border-stone-300 bg-white text-ink hover:border-[#f2a317] hover:text-[#f2a317]"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {mobilePanel ? (
          <>
            <div
              className="fixed inset-0 z-30 bg-black/40 xl:hidden"
              onClick={() => setMobilePanel(null)}
            />
            <div className="fixed bottom-0 left-0 right-0 z-40 mx-auto max-w-md rounded-t-[28px] border border-stone-200 bg-white p-5 shadow-2xl xl:hidden">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {mobilePanel === "options"
                      ? t("quickActions", "Quick Actions")
                      : mobilePanel === "cart"
                      ? t("cartPreview", "Cart Preview")
                      : t("wishlistPreview", "Wishlist Preview")}
                  </p>
                  <p className="text-xs text-stone-500">
                      {mobilePanel === "options"
                      ? t("chooseCartOrWishlist", "Choose cart or wishlist")
                      : mobilePanel === "cart"
                      ? `${cartCount} ${t("items", "items")} ${t("inCart", "in cart")}`
                      : `${wishlistCount} ${t("items", "items")} ${t("inWishlist", "in wishlist")}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobilePanel(null)}
                  className="rounded-full border border-stone-200 p-2 text-stone-500 transition hover:text-[#f2a317]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              {mobilePanel === "options" ? (
                <div className="mt-4 grid gap-3">
                  <button
                    type="button"
                    onClick={() => setMobilePanel("cart")}
                    className="pill-button w-full bg-ink text-pearl hover:bg-[#f2a317]"
                  >
                    Open Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobilePanel("wishlist")}
                    className="pill-button w-full border border-stone-300 bg-white text-ink hover:border-[#f2a317] hover:text-[#f2a317]"
                  >
                    Open Wishlist
                  </button>
                </div>
              ) : (
                <div className="mt-4 space-y-3 max-h-64 overflow-y-auto pr-1">
                  {mobilePanel === "cart" ? (
                    cartItems.length ? (
                      cartItems.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-3xl border border-stone-200 bg-white p-3"
                        >
                          <p className="text-sm font-semibold text-ink">{item.title}</p>
                          <p className="mt-1 text-xs text-stone-500">
                            {item.quantity} × ${item.price}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-3xl border border-dashed border-stone-300 bg-white/80 p-4 text-center text-sm text-stone-500">
                        Your cart is empty
                      </div>
                    )
                  ) : wishlistItems.length ? (
                    wishlistItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-3xl border border-stone-200 bg-white p-3"
                      >
                        <p className="text-sm font-semibold text-ink">{item.title}</p>
                        <p className="mt-1 text-xs text-stone-500">{item.category}</p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-3xl border border-dashed border-stone-300 bg-white/80 p-4 text-center text-sm text-stone-500">
                      No saved wishlist items yet
                    </div>
                  )}

                  <div className="mt-4 flex gap-3">
                    <Link
                      to={mobilePanel === "cart" ? "/cart" : "/wishlist"}
                      onClick={() => setMobilePanel(null)}
                      className="pill-button w-full bg-ink text-pearl hover:bg-[#f2a317] flex items-center justify-center"
                      aria-label={mobilePanel === "cart" ? "Cart" : "Wishlist"}
                    >
                      {mobilePanel === "cart" ? (
                        <CartIcon className="h-5 w-5" />
                      ) : (
                        <HeartIcon className="h-5 w-5" />
                      )}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </header>

    {(mobileTrayVisible || mobilePanel) ? (
      <div className="xl:hidden">
        <div className="fixed right-3 top-1/2 z-50 flex -translate-y-1/2 items-center gap-2">
          <div className="flex flex-col items-center gap-2 rounded-full border border-stone-200 bg-white/95 p-2 shadow-soft">
            <button
              type="button"
              onClick={() => {
                navigate("/cart");
                setMobileTrayVisible(true);
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-ink transition hover:bg-[#f2a317] hover:text-white"
              aria-label="Go to cart"
            >
              <CartIcon className="h-4 w-4" />
              {cartCount ? (
                <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#f2a317] px-1 text-[11px] font-semibold text-white">
                  {cartCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => {
                navigate("/wishlist");
                setMobileTrayVisible(true);
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-ink transition hover:bg-[#f2a317] hover:text-white"
              aria-label="Go to wishlist"
            >
              <HeartIcon className="h-4 w-4" />
              {wishlistCount ? (
                <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#f2a317] px-1 text-[11px] font-semibold text-white">
                  {wishlistCount}
                </span>
              ) : null}
            </button>

          </div>
          <button
            type="button"
            onClick={() => setMobilePanel((current) => (current ? null : "options"))}
            className="h-16 w-2 rounded-full bg-stone-300 shadow-sm transition hover:bg-[#f2a317]"
            aria-label="Open mobile cart and wishlist panel"
          />
        </div>
      </div>
    ) : null}
  </>
  );
}
