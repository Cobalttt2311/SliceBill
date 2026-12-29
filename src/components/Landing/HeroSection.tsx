import { ArrowRight } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";

interface HeroSectionProps {
  onStartApp: () => void;
}

export function HeroSection({ onStartApp }: HeroSectionProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  return (
    <section className="relative flex min-h-[calc(100vh-4.5rem)] items-center overflow-hidden px-4 py-12 sm:min-h-[calc(100vh-5.5rem)] sm:px-6 sm:py-16 lg:px-8">
      <div className="relative mx-auto w-full max-w-5xl">
        <div className="animate-float-slow pointer-events-none absolute -left-2 -top-6 hidden lg:block">
          <img
            src="/assets/food.webp"
            alt=""
            className="h-28 w-28 object-contain drop-shadow-md"
          />
          <svg
            className="ml-14 mt-1 h-14 w-16 text-[#93C0EB]"
            viewBox="0 0 64 56"
            fill="none"
          >
            <path
              d="M8 6 C 10 32, 32 42, 54 38"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M47 32 L56 38 L48 45"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="animate-float-delayed pointer-events-none absolute -right-2 top-8 hidden lg:block">
          <img
            src="/assets/wallet.webp"
            alt=""
            className="h-28 w-28 object-contain drop-shadow-md"
          />
        </div>

        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-3xl font-extrabold leading-[1.18] tracking-tight text-[#1E293B] sm:text-5xl lg:text-[56px]">
            {t.heroTitleBefore}{" "}
            <span className="relative inline-block text-[#4A90D9]">
              {t.heroWordSplit}
              <svg
                className="absolute -bottom-1.5 left-0 w-full text-[#88C0F7]"
                viewBox="0 0 120 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 8 Q 20 2, 40 7 T 80 6 T 118 7"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            {t.heroWordAnd}{" "}
            <span className="relative inline-block text-[#D9921E]">
              {t.heroWordCalc}
              <svg
                className="absolute -bottom-1.5 left-0 w-full text-[#F6C85F]"
                viewBox="0 0 120 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 7 Q 25 11, 50 5 T 95 7 T 118 6"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            {t.heroTitleAfter}
          </h1>

          <p className="mx-auto mt-7 max-w-lg text-sm leading-relaxed text-[#64748B] sm:text-base">
            {t.heroSubtitle}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onStartApp}
              className="group inline-flex items-center gap-3 rounded-full bg-[#4A90D9] py-2.5 pl-7 pr-2.5 text-sm font-bold text-white shadow-[0_12px_28px_rgba(74,144,217,0.3)] transition-all duration-200 hover:bg-[#3678BF] active:scale-95 sm:text-base"
            >
              <span>{t.letsStart}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#3678BF] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
