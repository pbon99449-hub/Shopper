import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./Icons";

export default function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = "left",
}) {
  const alignment = align === "center" ? "text-center items-center" : "text-left items-start";

  return (
    <div
      className={`mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between ${alignment}`}
    >
      <div className="max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
          {eyebrow}
        </p>
        <h2 className="text-4xl font-semibold text-ink sm:text-5xl">{title}</h2>
        {description ? (
          <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">
            {description}
          </p>
        ) : null}
      </div>

      {action ? (
        <Link
          to={action.to}
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-bronze"
        >
          {action.label}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}
