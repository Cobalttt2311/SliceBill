import { useLanguageStore } from "../../i18n/useLanguage";

export function LanguageToggle() {
  const lang = useLanguageStore((s) => s.lang);
  const setLang = useLanguageStore((s) => s.setLang);

  return (
    <div
      className="inline-flex items-center rounded-full border border-[#DCEAF7] bg-white p-0.5 shadow-[0_2px_8px_rgba(74,144,217,0.06)]"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLang("id")}
        className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-all duration-150 ${
          lang === "id"
            ? "bg-[#4A90D9] text-white shadow-2xs"
            : "text-[#64748B] hover:text-[#1E293B]"
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-all duration-150 ${
          lang === "en"
            ? "bg-[#4A90D9] text-white shadow-2xs"
            : "text-[#64748B] hover:text-[#1E293B]"
        }`}
      >
        EN
      </button>
    </div>
  );
}
