'use client';

import { useEffect, useState } from 'react';
import { Trash } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Input } from '@/components/ui/input';

interface SingleSelectSearchProps {
  fetcher: (query: string) => Promise<any[]>;
  valueKey: string;
  labelKey: string | ((item: any) => string);
  selected: any | null;
  onChange: (selected: any | null) => void;
  placeholder?: string;
  minLength?: number;
}

export const SingleSelectSearch = ({
  fetcher,
  valueKey,
  labelKey,
  selected,
  onChange,
  placeholder,
  minLength = 3
}: SingleSelectSearchProps) => {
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
    onChange(item);
    setQuery('');
    setOptions([]);
  };

  return (
    <div className="space-y-2">
      {selected && (
        <div className="text-sm flex items-center text-gray-700 dark:text-gray-200">
          <span className="font-medium">{getLabel(selected)}</span>
          {selected.id && (
            <button
              onClick={() => onChange(null)}
              className=" mx-1 text-xs text-red-500 hover:underline">
              <Trash size={16} />
            </button>
          )}
        </div>
      )}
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

export default SingleSelectSearch;
