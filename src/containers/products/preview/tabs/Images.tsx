import React from 'react';
import { useTranslations } from 'next-intl';

import { TabsContent } from '@/components/ui/tabs';
import ImageNotFoundIcon from '@/components/icons/image-not-found-icon';

type Props = {
  // TODO: Define the type for files when endpoint is ready
  images: any[];
};

const ImagesTab = ({ images }: Props) => {
  const t = useTranslations('products');
  const tCommon = useTranslations('common');

  if (images.length === 0) {
    return (
      <TabsContent value="images" className="mt-6">
        <div className="w-full  py-[45px] border border-lightGray flex flex-col items-center gap-y-4">
          <p className="text-xs text-[#6F42C1] font-bold">
            {tCommon('messages.notFound', {
              field: t('imageAndFile')
            })}
          </p>
          <ImageNotFoundIcon />
        </div>
      </TabsContent>
    );
  }

  return <div>ImagesTab</div>;
};

export default ImagesTab;
