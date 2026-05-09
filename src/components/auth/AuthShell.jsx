import { Link } from "react-router-dom";
import { LogoMark, ShieldIcon, SupportIcon, WalletIcon } from "../common/Icons";

const authHighlights = [
  {
    title: "Secure sign-in",
    text: "Persistent session storage with a smoother checkout flow.",
    icon: ShieldIcon,
  },
  {
    title: "Saved profile",
    text: "Use your account details to speed up billing and ordering.",
    icon: WalletIcon,
  },
  {
    title: "Priority support",
    text: "Keep your shopping history and access account actions quickly.",
    icon: SupportIcon,
  },
];

export default function AuthShell({
  badge,
  title,
  description,
  footerText,
  footerLinkLabel,
  footerLinkTo,
  children,
}) {
  return (
    <div className="section-space">
      <div className="content-shell">
        <div className="grid gap-8 xl:grid-cols-[0.92fr_1.08fr]">
          <aside className="relative overflow-hidden rounded-[32px] bg-ink px-6 py-8 text-pearl shadow-premium sm:px-8 sm:py-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.16),transparent_22%),radial-gradient(circle_at_bottom_right,rgba(173,111,70,0.35),transparent_28%)]" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <LogoMark />
                <div>
                  <p className="text-2xl font-semibold tracking-[0.2em]">Shopper</p>
                  <p className="text-xs uppercase tracking-[0.35em] text-stone-300">
                    Member Access
                  </p>
                </div>
              </div>

              <div className="mt-10">
                <div className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-sand">
                  {badge}
                </div>
                <h1 className="mt-5 max-w-lg text-5xl font-semibold leading-tight sm:text-6xl">
                  {title}
                </h1>
                <p className="mt-5 max-w-xl text-sm leading-8 text-stone-300 sm:text-base">
                  {description}
                </p>
              </div>

              <div className="mt-10 grid gap-4">
                {authHighlights.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur"
                    >
                      <div className="mb-3 inline-flex rounded-2xl bg-white/10 p-3 text-sand">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-xl font-semibold">{item.title}</h2>
                      <p className="mt-2 text-sm leading-7 text-stone-300">{item.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          <section className="glass-panel p-6 sm:p-8 lg:p-10">
            {children}

            <div className="mt-8 border-t border-stone-200 pt-6 text-sm text-stone-500">
              {footerText}{" "}
              <Link to={footerLinkTo} className="font-semibold text-bronze hover:text-ink">
                {footerLinkLabel}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
