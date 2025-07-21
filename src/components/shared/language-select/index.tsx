'use client';

import { PlaceType } from '@/types/enums/common';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import LanguageFlag from '../language-flag';

export default function LanguageSelect({
  value,
  onValueChange
}: {
  value: string;
  onValueChange: (val: string) => void;
}) {
  const { settingsLocales } = useLanguageSettings(PlaceType.WEB);
  const current = settingsLocales.find(l => l.code === value);

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        icon={current && <LanguageFlag lang={current} />}
        className="w-full">
        <SelectValue placeholder="Language" />
      </SelectTrigger>

      <SelectContent>
        {settingsLocales.map(lang => (
          <SelectItem
            key={lang.code}
            value={lang.code}
            icon={<LanguageFlag lang={lang} />}>
            {lang.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
