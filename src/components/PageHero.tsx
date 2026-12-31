import React from "react";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  backLink?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  badge,
  backLink,
  actions,
  children,
}: PageHeroProps) {
  return (
    <section className="relative w-full overflow-hidden rounded-b-[40px] bg-[#2B2BD6] pb-20 pt-8 text-white sm:pb-24 sm:pt-10">
      <div className="relative z-10 w-full px-6 md:px-10 lg:px-14">
        {backLink ? <div className="mb-4">{backLink}</div> : null}

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#FFB000]">
              {eyebrow}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,4.2rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-white">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#E3E3FF] sm:text-lg">
                {subtitle}
              </p>
            ) : null}
            {actions ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {actions}
              </div>
            ) : null}
          </div>

          {badge ? <div className="shrink-0">{badge}</div> : null}
        </div>

        {children ? <div className="mt-6">{children}</div> : null}
      </div>

      {/* Signature golden scalloped arches matching Home page */}
      <svg
        className="pointer-events-none absolute bottom-[-2px] left-0 h-[76px] w-full sm:h-[92px]"
        viewBox="0 0 1200 110"
        preserveAspectRatio="none"
        fill="none"
        stroke="#FFB000"
        strokeWidth="3"
        opacity="0.72"
        aria-hidden="true"
      >
        <path d="M0 110Q150-20 300 110Q450-20 600 110Q750-20 900 110Q1050-20 1200 110M0 108H1200" />
      </svg>
    </section>
  );
}
