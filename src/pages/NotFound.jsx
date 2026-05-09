import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="content-shell section-space">
      <div className="glass-panel px-6 py-14 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">404</p>
        <h1 className="mt-4 text-5xl font-semibold text-ink">{t("pageNotFound", "Page not found")}</h1>
        <p className="mt-4 text-sm leading-7 text-stone-500">
          The page you requested is not available. Head back to the storefront to keep shopping.
        </p>
        <Link to="/" className="pill-button mt-8 bg-ink text-pearl hover:bg-bronze">
          {t("backHome", "Back Home")}
        </Link>
      </div>
    </div>
  );
}
