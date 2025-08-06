import Image from 'next/image';
import Link from 'next/link';
import { getDateRange } from '@/helper/date';
import {
  Briefcase,
  Calculator,
  ChartCandlestick,
  ListOrdered,
  MapPinHouse,
  Package,
  Tv
} from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import DocIcon from '@/components/icons/doc-icon';
import EditIcon from '@/components/icons/edit-icon';

interface IProps {
  dateFilter: string;
  totalProductCount: number;
  lastSevenDaysProductCount: number;
  totalBrandCount: number;
  productsWithoutMediaCount: number;
}
const FirstCardLine = ({
  dateFilter,
  totalProductCount,
  lastSevenDaysProductCount,
  totalBrandCount,
  productsWithoutMediaCount
}: IProps) => {
  const t = useTranslations('dashboard');
  const cardData = [
    {
      title: t('total-product-count'),
      value: totalProductCount,
      icon: '/images/static/dashboard/doc.png'
    },
    {
      title: `${t('new-product-count')} (${t('last-7days')})`,
      value: lastSevenDaysProductCount,
      icon: '/images/static/dashboard/edit.png'
    },
    {
      title: t('total-brand-count'),
      value: totalBrandCount,
      icon: '/images/static/dashboard/puzzle.png'
    },
    {
      title: t('product-count-without-image'),
      value: productsWithoutMediaCount,
      icon: '/images/static/dashboard/img.png'
    }
  ];
  return (
    <div className="grid gap-6 pb-2 md:grid-cols-2 xl:grid-cols-4">
      {cardData.map((card, index) => (
        <Card
          key={index}
          className="relative p-0 rounded-[12px] shadow-[0px_1px_2px_0px_#0000000D]">
          <CardContent className="p-4 flex gap-4 ">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 relative">
                <Image src={card.icon} alt="Dashboard Icon" fill />
              </div>
              <div className="font-[700] text-[24px] ">{card.value}</div>
            </div>
            <div className="font-[700] text-[20px] ">{card.title}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default FirstCardLine;
