import Link from "next/link";
import { NAV_SECTIONS } from "@/lib/format";

interface SectionHeaderProps {
  step: string;
  eyebrow: string;
  title: string;
  description: string;
  badge?: string;
}

export function SectionHeader({
  step,
  eyebrow,
  title,
  description,
  badge,
}: SectionHeaderProps) {
  return (
    <div className="border-b border-slate-200 pb-6">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center rounded-md bg-[#0f2942]/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#0f2942]">
          Sección {step}
        </span>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {eyebrow}
        </span>
        {badge ? (
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
            {badge}
          </span>
        ) : null}
      </div>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
        {description}
      </p>
    </div>
  );
}

interface PagePagerProps {
  currentHref: string;
}

export function PagePager({ currentHref }: PagePagerProps) {
  const index = NAV_SECTIONS.findIndex((item) => item.href === currentHref);
  const prev = index > 0 ? NAV_SECTIONS[index - 1] : null;
  const next =
    index >= 0 && index < NAV_SECTIONS.length - 1 ? NAV_SECTIONS[index + 1] : null;

  return (
    <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
      {prev ? (
        <Link
          href={prev.href}
          className="group flex flex-col rounded-lg border border-slate-200 bg-white px-4 py-3 transition-colors hover:border-slate-300 hover:bg-slate-50"
        >
          <span className="text-xs font-medium text-slate-500">
            ← Anterior ({prev.step})
          </span>
          <span className="mt-0.5 text-sm font-semibold text-slate-900 group-hover:text-[#0f2942]">
            {prev.label}
          </span>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          href={next.href}
          className="group flex flex-col rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-slate-300 hover:bg-slate-50 sm:text-right"
        >
          <span className="text-xs font-medium text-slate-500">
            Siguiente ({next.step}) →
          </span>
          <span className="mt-0.5 text-sm font-semibold text-slate-900 group-hover:text-[#0f2942]">
            {next.label}
          </span>
        </Link>
      ) : null}
    </div>
  );
}
