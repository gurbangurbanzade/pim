'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

type MultiSelectSearchProps = {
  fetcher: (query: string) => Promise<any[]>;
  valueKey: string;
  labelKey: string | ((item: any) => string);
  selected: any[];
  onChange: (selected: any[]) => void;
  placeholder?: string;
  minLength?: number;
};

export const MultiSelectSearch = ({
  fetcher,
  valueKey,
  labelKey,
  selected,
  onChange,
  placeholder,
  minLength = 3
}: MultiSelectSearchProps) => {
  const t = useTranslations('common');
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  const fetchOptions = async (search: string) => {
    setIsLoading(true);
    const res = await fetcher(search);
    setOptions(res || []);
    setIsLoading(false);
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length >= minLength) {
        setShowMessage(false);
        fetchOptions(query);
      } else {
        setOptions([]);
        setShowMessage(true);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const getValue = (item: any) => item[valueKey];
  const getLabel = (item: any) =>
    typeof labelKey === 'function' ? labelKey(item) : item[labelKey];

  const handleSelect = (item: any) => {
    if (!selected.some(s => getValue(s) === getValue(item))) {
      onChange([...selected, item]);
    }
    setQuery('');
    setOptions([]);
  };

  const handleRemove = (value: any) => {
    onChange(selected.filter(item => getValue(item) !== value));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {selected.map(item => (
          <Badge
            key={getValue(item)}
            variant="secondary"
            className="flex items-center gap-1">
            {getLabel(item)}
            <X
              className="w-3 h-3 cursor-pointer"
              onClick={() => handleRemove(getValue(item))}
            />
          </Badge>
        ))}
      </div>
      <Input
        placeholder={placeholder}
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      {showMessage && (
        <p className="text-sm text-gray-500">
          {t('placeholders.enter3OrMoreCharacters')}
        </p>
      )}
      {isLoading && (
        <p className="text-sm text-gray-500">{t('actions.searching')}</p>
      )}
      {!isLoading && options.length > 0 && (
        <div className="border rounded-md p-2 max-h-40 overflow-y-auto space-y-1">
          {options.map(option => (
            <div
              key={getValue(option)}
              className="cursor-pointer hover:bg-muted px-2 py-1 rounded"
              onClick={() => handleSelect(option)}>
              {getLabel(option)}
            </div>
          ))}
        </div>
      )}
      {!isLoading &&
        options.length === 0 &&
        !showMessage &&
        query.length >= minLength && (
          <p className="text-sm text-gray-500">
            {t('messages.noResultsFound')}
          </p>
        )}
    </div>
  );
};
