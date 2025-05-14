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

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';

interface IProps {
  dateFilter: string;
  totalStockCount: number;
  totalLocationCount: number;
  totalChannelCount: number;
}
const SecondCardLine = ({
  dateFilter,
  totalStockCount,
  totalLocationCount,
  totalChannelCount
}: IProps) => {
  const secondCardData = [
    {
      title: 'Toplam Stok Sayısı',
      value: totalStockCount,
      href: '/product-management',
      icon: <ChartCandlestick className="w-4 h-4 " />
    },
    {
      title: 'Toplam Lokasyon Sayısı',
      href: 'store-management/location',
      value: totalLocationCount,
      icon: <MapPinHouse className="w-4 h-4 " />
    },
    {
      title: 'Toplam Kanal Sayısı',
      href: '/settings/channel',
      value: totalChannelCount,
      icon: <Tv className="w-4 h-4 " />
    }
  ];

  return (
    <div className="grid gap-4  md:grid-cols-2 xl:grid-cols-3">
      {secondCardData.map((card, index) => (
        <Link key={index} href={card.href || '#'}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              {card.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
};

export default SecondCardLine;
