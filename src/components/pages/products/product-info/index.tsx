import React from 'react';
import { useTranslations } from 'next-intl';

import { TProduct } from '@/types/product.type';
import StatusBadge from '@/components/shared/status-badge';

type Props = {
  product: TProduct;
};

const ProductInfo = ({ product }: Props) => {
  const t = useTranslations('products');
  const imageUrl = product.image?.uri?.[0]?.uri;
  return (
    <div className="grid md:grid-cols-[180px,1fr] gap-5">
      <div className="w-full h-[180px] border border-softGray rounded-[3px] p-4 md:p-[23px]">
        <img
          src={imageUrl || '/images/icons/image-placeholder.svg'}
          onError={e => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/icons/image-placeholder.svg';
          }}
          className="w-full h-full object-contain"
        />
      </div>
      <div>
        <h2 className="font-bold text-lg text-black tracking-[0%]">
          {product.name.filter(Boolean)[0].value}
        </h2>
        <div className="mt-4 mb-2.5 text-xs flex gap-x-2.5 items-center">
          <span className="text-black font-bold">{t('status')}: </span>
          <StatusBadge
            status={product.status}
            label={t(`statusOptions.${product.status}`)}
          />
        </div>
        <div className="flex gap-x-[30px] items-center flex-wrap text-xs">
          <div className="flex gap-x-2.5 items-center">
            <span className="text-black font-bold">{t('sku')}: </span>
            <span className="font-medium">{product.sku}</span>
          </div>
          <div className="flex gap-x-2.5 items-center">
            <span className="text-black font-bold">{t('brand')}: </span>
            <span className="font-medium">{product.brand?.name || '-'}</span>
          </div>
          <div className="flex gap-x-2.5 items-center">
            <span className="text-black font-bold">{t('productFamily')}: </span>
            <span className="font-medium">
              {product.family?.name?.[0]?.value || '-'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductInfo;
