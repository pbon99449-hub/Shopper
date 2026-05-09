import { blogPosts } from "../data/siteContent";
import { useLanguage } from "../context/LanguageContext";

export default function Blog() {
  const { t } = useLanguage();
  return (
    <div className="section-space">
      <div className="content-shell">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
            Blog
          </p>
          <h1 className="mt-3 text-5xl font-semibold text-ink">{t("storiesTitle", "Stories from the Shopper journal")}</h1>
          <p className="mt-4 text-sm leading-7 text-stone-500">
            A simple editorial page with three blog cards to round out the storefront.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {blogPosts.map((post) => (
            <article key={post.title} className="premium-card overflow-hidden">
              <img src={post.image} alt={post.title} className="h-64 w-full object-cover" />
              <div className="space-y-4 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
                  Editorial
                </p>
                <h2 className="text-3xl font-semibold text-ink">{post.title}</h2>
                <p className="text-sm leading-7 text-stone-500">{post.description}</p>
                <button
                  type="button"
                  className="pill-button border border-stone-300 bg-white text-ink hover:border-bronze hover:text-bronze"
                >
                  {t("readMore", "Read More")}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
