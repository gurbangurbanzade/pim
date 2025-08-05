import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { DEFAULT_LOCALE } from '@/constants';
import { TProductAttributeGroup } from '@/types/product.type';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion';
import { Switch } from '@/components/ui/switch';
import { TabsContent } from '@/components/ui/tabs';

type Props = {
  attributeGroups: TProductAttributeGroup[];
};

const FeaturesTab = ({ attributeGroups }: Props) => {
  const tCommon = useTranslations('common');
  console.log('attributeGroups', attributeGroups);

  return (
    <TabsContent value="features" className="mt-6">
      <Accordion type="multiple" className="w-full  grid grid-cols-2 gap-4">
        {attributeGroups.map(ag => (
          <AccordionItem
            key={ag.groupId}
            value={String(ag.groupId)}
            className="!border border-lightGray rounded-[3px] overflow-hidden h-fit">
            <AccordionTrigger className="bg-[#3C82F64D] rounded-b-none rounded-t-[2px] pl-6 py-2.5 pr-3.5 uppercase font-bold text-xs !no-underline">
              {ag.groupName.find(name => name.locale === DEFAULT_LOCALE)
                ?.value ||
                ag.groupAlias ||
                '-'}
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-4 text-balance px-6 py-4 text-xs font-bold">
              {ag.attributes.map(attr => (
                <div
                  key={attr.id}
                  className="flex items-center justify-between">
                  <span>
                    {attr.name.find(name => name.locale === DEFAULT_LOCALE)
                      ?.value ||
                      attr.alias ||
                      '-'}
                    :
                  </span>
                  <span className="max-w-[120px] truncate">
                    {(attr.type === 'text' ||
                      attr.type === 'number' ||
                      attr.type === 'date') &&
                      (attr.value.find(val => val.locale === DEFAULT_LOCALE)
                        ?.value ||
                        '-')}
                    {attr.type === 'select' &&
                      (attr.options?.find(
                        opt => String(opt.id) === attr.value[0]?.value
                      )?.value[0]?.value ||
                        '-')}
                    {attr.type === 'boolean' && (
                      <Switch
                        checked={attr.value[0]?.value === 'true'}
                        readOnly
                      />
                    )}
                    {attr.type === 'file' &&
                      (attr.value[0]?.value ? (
                        <Link
                          href={attr.value[0].value}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#6e42c1c9] text-nowrap  text-xs">
                          {tCommon('actions.openFile')}
                        </Link>
                      ) : (
                        '-'
                      ))}
                    {attr.type === 'image' &&
                      (attr.images?.[0]?.uri ? (
                        <img
                          className="w-[46px] h-[46px] object-contain"
                          src={attr.images?.[0]?.uri[0].uri}
                        />
                      ) : (
                        ''
                      ))}
                  </span>
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </TabsContent>
  );
};

export default FeaturesTab;
