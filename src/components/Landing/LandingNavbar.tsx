import { ArrowRight } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { LanguageToggle } from "../common/LanguageToggle";

interface LandingNavbarProps {
  onStartApp: () => void;
}

export function LandingNavbar({ onStartApp }: LandingNavbarProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  return (
    <header className="sticky top-0 z-30 bg-[#FBFDFF]/85 backdrop-blur-md">
      <div className="mx-auto grid h-18 max-w-6xl grid-cols-[auto_1fr] items-center gap-2 px-4 sm:h-22 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="flex items-center justify-start">
          <img
            src="/assets/logo.webp"
            alt="SliceBill"
            className="h-14 w-auto object-contain transition-transform duration-200 hover:scale-105 sm:h-20"
          />
        </div>

        <div className="hidden justify-center md:flex">
          <nav className="inline-flex items-center gap-1 rounded-full border border-[#E2ECF7] bg-white px-2.5 py-1.5 shadow-[0_2px_12px_rgba(74,144,217,0.06)]">
            <a
              href="#fitur"
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-[#475569] transition-all duration-200 hover:bg-[#EBF4FC] hover:text-[#2264A8] active:scale-95"
            >
              {t.navFeatures}
            </a>
            <a
              href="#cara-kerja"
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-[#475569] transition-all duration-200 hover:bg-[#EBF4FC] hover:text-[#2264A8] active:scale-95"
            >
              {t.navHowItWorks}
            </a>
          </nav>
        </div>

        <div className="flex items-center justify-end gap-1.5 sm:gap-2.5">
          <LanguageToggle />
          <button
            type="button"
            onClick={onStartApp}
            className="group inline-flex items-center gap-2 rounded-full border border-[#DCEAF7] bg-white py-1 pl-3 pr-1 text-xs font-bold text-[#1E293B] shadow-[0_4px_14px_rgba(74,144,217,0.1)] transition-all duration-200 hover:border-[#B9DAF7] hover:bg-[#F4F8FC] active:scale-95 sm:gap-2.5 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:text-sm"
          >
            <span>{t.letsSplit}</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4A90D9] text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:bg-[#3678BF] sm:h-8 sm:w-8">
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
