import React from 'react';

import { DEFAULT_LOCALE } from '@/constants';
import { TProduct } from '@/types/product.type';
import { TabsContent } from '@/components/ui/tabs';

type Props = {
  product: TProduct;
};

const DescriptionTab = ({ product }: Props) => {
  const description =
    product.description.find(d => d.locale === DEFAULT_LOCALE)?.value ||
    product.description[0]?.value ||
    '';
  return (
    <TabsContent value="description" className="bg-muted rounded-md mt-6">
      <div
        className="prose max-w-none p-4"
        dangerouslySetInnerHTML={{ __html: description }}
      />
    </TabsContent>
  );
};

export default DescriptionTab;
