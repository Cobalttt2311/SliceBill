import { ArrowRight } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";

interface HowItWorksSectionProps {
  onStartApp: () => void;
}

export function HowItWorksSection({ onStartApp }: HowItWorksSectionProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  return (
    <section id="cara-kerja" className="bg-[#FBFDFF] py-14 sm:py-28">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#4A90D9] via-[#5BA0E6] to-[#74B3F0] px-5 py-10 text-white shadow-[0_18px_48px_rgba(74,144,217,0.22)] sm:rounded-[36px] sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-extrabold leading-snug sm:text-3xl">
              {t.howHeading}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              { img: "/assets/add.webp", step: t.step1Title, desc: t.step1Desc },
              { img: "/assets/note.webp", step: t.step2Title, desc: t.step2Desc },
              { img: "/assets/checkmark.webp", step: t.step3Title, desc: t.step3Desc },
            ].map((item) => (
              <div
                key={item.step}
                className="group flex flex-col items-center rounded-3xl bg-white/15 p-6 text-center backdrop-blur-xs ring-1 ring-white/25 transition-all duration-200 hover:bg-white/20"
              >
                <img
                  src={item.img}
                  alt={item.step}
                  className="h-22 w-22 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-110"
                />
                <h3 className="mt-5 font-display text-base font-bold text-white">{item.step}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85">{item.desc}</p>
              </div>
            ))}
          </div>

          <div
            id="privasi"
            className="mt-8 flex flex-col items-center justify-between gap-5 rounded-3xl bg-white/95 p-5 text-center text-[#1E293B] shadow-md sm:mt-10 sm:flex-row sm:p-8 sm:text-left"
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-5">
              <img
                src="/assets/load.webp"
                alt={t.privacyTitle}
                className="h-16 w-16 shrink-0 object-contain drop-shadow-sm sm:h-18 sm:w-18"
              />
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#1E293B] sm:text-xl">
                  {t.privacyTitle}
                </h3>
                <p className="mt-1 max-w-lg text-xs leading-relaxed text-[#64748B] sm:text-sm">
                  {t.privacyDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartApp}
              className="group inline-flex shrink-0 items-center gap-2.5 rounded-full bg-[#4A90D9] py-2.5 pl-6 pr-2.5 text-sm font-bold text-white shadow-md transition-all duration-200 hover:bg-[#3678BF] active:scale-95"
            >
              <span>{t.letsSplit}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#3678BF] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
