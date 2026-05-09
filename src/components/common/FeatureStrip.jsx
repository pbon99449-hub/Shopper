import { featureHighlights } from "../../data/siteContent";
import { ShippingIcon, SupportIcon, WalletIcon, ShieldIcon } from "./Icons";

const iconMap = {
  shipping: ShippingIcon,
  wallet: WalletIcon,
  support: SupportIcon,
  shield: ShieldIcon,
};

export default function FeatureStrip() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {featureHighlights.map((feature) => {
        const Icon = iconMap[feature.icon];

        return (
          <article key={feature.title} className="glass-panel p-5">
            <div className="mb-4 inline-flex rounded-2xl bg-bronze/10 p-3 text-bronze">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold text-ink">{feature.title}</h3>
            <p className="mt-2 text-sm leading-7 text-stone-600">{feature.text}</p>
          </article>
        );
      })}
    </div>
  );
}
