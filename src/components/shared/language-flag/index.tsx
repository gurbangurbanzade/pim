import React from 'react';

const flagMap: Record<string, string> = {
  en: 'gb',
  tr: 'tr',
  de: 'de',
  fr: 'fr',
  es: 'es',
  it: 'it',
  pt: 'pt',
  nl: 'nl',
  sv: 'se',
  da: 'dk',
  fi: 'fi',
  no: 'no',
  pl: 'pl',
  cs: 'cz',
  sk: 'sk',
  ro: 'ro',
  hu: 'hu',
  bg: 'bg',
  uk: 'ua',
  ru: 'ru',
  zh: 'cn',
  ja: 'jp',
  ko: 'kr',
  hi: 'in',
  th: 'th',
  vi: 'vn',
  ar: 'sa',
  fa: 'ir',
  he: 'il',
  sw: 'ke',
  id: 'id',
  ms: 'my',
  el: 'gr',
  sr: 'rs',
  hr: 'hr',
  et: 'ee',
  lt: 'lt',
  lv: 'lv'
};

type Props = {
  lang: {
    flag?: string | null;
    code: string;
    name?: string;
  };
  className?: string;
};

const LanguageFlag: React.FC<Props> = ({ lang, className = '' }) => {
  const countryCode = flagMap[lang.flag || lang.code];

  return (
    <img
      src={
        countryCode
          ? `https://flagcdn.com/w40/${countryCode}.png`
          : '/images/icons/image-placeholder.svg'
      }
      alt={lang.name}
      className={`w-[30px] h-[30px] object-contain ${className}`}
    />
  );
};

export default LanguageFlag;
