import React from 'react';

import { TProduct } from '@/types/product.type';
import { TabsContent } from '@/components/ui/tabs';

type Props = {
  product: TProduct;
};

const DescriptionTab = ({ product }: Props) => {
  return (
    <TabsContent value="description" className="bg-muted rounded-md mt-6">
      {product.description.filter(Boolean).map(desc => (
        <div key={desc.locale} className="p-4">
          <h3 className="text-lg font-semibold mb-2">{desc.locale}</h3>
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: desc.value }}
          />
        </div>
      ))}
    </TabsContent>
  );
};

export default DescriptionTab;
