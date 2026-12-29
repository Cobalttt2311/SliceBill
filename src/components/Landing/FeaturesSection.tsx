import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";

export function FeaturesSection() {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  return (
    <section id="fitur" className="bg-[#F3F8FE] py-14 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center sm:text-left">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">
            {t.featuresHeading}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="group relative overflow-hidden rounded-[28px] bg-[#E3F1FD] p-8 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg">
            <svg
              className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 text-[#C5E1FA]"
              viewBox="0 0 120 120"
              fill="none"
            >
              <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="6" />
              <circle cx="60" cy="60" r="36" stroke="currentColor" strokeWidth="6" />
              <circle cx="60" cy="60" r="20" stroke="currentColor" strokeWidth="6" />
            </svg>

            <div className="relative z-10">
              <img
                src="/assets/food.webp"
                alt={t.feat1Title}
                className="h-18 w-18 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
              />
              <h3 className="mt-6 font-display text-xl font-extrabold text-[#1E293B]">
                {t.feat1Title}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                {t.feat1Desc}
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-[28px] bg-[#5B9EE1] p-8 text-white shadow-[0_12px_30px_rgba(74,144,217,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
            <svg
              className="pointer-events-none absolute -right-4 top-4 h-24 w-32 text-white/20"
              viewBox="0 0 120 80"
              fill="currentColor"
            >
              <path d="M10 40 Q 25 10, 45 35 T 85 30 T 115 45 Q 100 75, 65 65 T 10 40 Z" />
            </svg>

            <div className="relative z-10">
              <img
                src="/assets/equal.webp"
                alt={t.feat2Title}
                className="h-18 w-18 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
              />
              <h3 className="mt-6 font-display text-xl font-extrabold text-white">
                {t.feat2Title}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-white/90 sm:text-sm">
                {t.feat2Desc}
              </p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-[28px] bg-[#FFF1C9] p-8 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg">
            <svg
              className="pointer-events-none absolute right-3 top-3 h-24 w-24 text-[#F3D785]"
              viewBox="0 0 80 80"
              fill="currentColor"
            >
              {[10, 26, 42, 58].map((x) =>
                [10, 26, 42, 58].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />)
              )}
            </svg>

            <div className="relative z-10">
              <img
                src="/assets/taxes.webp"
                alt={t.feat3Title}
                className="h-18 w-18 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
              />
              <h3 className="mt-6 font-display text-xl font-extrabold text-[#1E293B]">
                {t.feat3Title}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#5C4B28] sm:text-sm">
                {t.feat3Desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
