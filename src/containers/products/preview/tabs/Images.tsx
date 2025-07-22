import React from 'react';
import { useTranslations } from 'next-intl';

import { TabsContent } from '@/components/ui/tabs';
import ImageNotFoundIcon from '@/components/icons/image-not-found-icon';
import Spinner from '@/components/shared/spinner';

type Props = {
  // TODO: Define the type for files when endpoint is ready
  images: string[] | null;
};

const ImagesTab = ({ images }: Props) => {
  const t = useTranslations('products');
  const tCommon = useTranslations('common');

  if (!images) {
    return (
      <TabsContent value="images" className="mt-6">
        <div className="w-full py-[45px]   border border-lightGray">
          <Spinner className="mt-0" />
        </div>
      </TabsContent>
    );
  }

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

  return (
    <TabsContent value="images" className="mt-6">
      <div className="w-full p-6 border border-lightGray flex flex-col items-center gap-y-4">
        <div className="grid grid-cols-3 md:grid-cols-4 gap-7">
          {images.map((image, index) => (
            <div
              className="border border-lightGray rounded-[3px] pt-3.5 px-[13px] pb-4"
              key={index}>
              <img
                src={image || '/images/icons/image-placeholder.svg'}
                alt={`Product Image ${index + 1}`}
                onError={e => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/icons/image-placeholder.svg';
                }}
                className="w-full"
              />
            </div>
          ))}
        </div>
      </div>
    </TabsContent>
  );
};

export default ImagesTab;
