import { Globe, MapPin } from 'lucide-react';
import { COUNTRIES, LANGUAGES, TRANSLATIONS } from '../data/i18n';
import type { CountryCode, LanguageCode } from '../types/game';

interface LocaleSelectorBarProps {
  language: LanguageCode;
  country: CountryCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChangeCountry: (country: CountryCode) => void;
  compact?: boolean;
}

export function LocaleSelectorBar({
  language,
  country,
  onChangeLanguage,
  onChangeCountry,
  compact = false,
}: LocaleSelectorBarProps) {
  const t = TRANSLATIONS[language];

  return (
    <div
      className={`storybook-card flex flex-wrap items-center gap-3 rounded-3xl ${
        compact ? 'px-4 py-2.5' : 'px-5 py-3.5'
      }`}
    >
      <label className="flex items-center gap-2 text-sm font-bold text-[#4B3224]">
        <Globe className="h-4 w-4 shrink-0 text-[#3194DE]" />
        <span className="whitespace-nowrap">{t.languageLabel}:</span>
        <select
          value={language}
          onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
          className="rounded-xl border-2 border-[#EBDAB9] bg-white px-2.5 py-1.5 font-display text-sm font-semibold text-[#4B3224] outline-none focus:border-[#3194DE]"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-2 text-sm font-bold text-[#4B3224]">
        <MapPin className="h-4 w-4 shrink-0 text-[#2FA660]" />
        <span className="whitespace-nowrap">{t.countryLabel}:</span>
        <select
          value={country}
          onChange={(e) => onChangeCountry(e.target.value as CountryCode)}
          className="rounded-xl border-2 border-[#EBDAB9] bg-white px-2.5 py-1.5 font-display text-sm font-semibold text-[#4B3224] outline-none focus:border-[#2FA660]"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name} ({c.currency})
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
