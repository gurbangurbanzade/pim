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
  totalOrderCount: number;
  totalOrderAmount: number;
  totalOrdersShipped: number;
  totalProductsCount: number;
}
const FirstCardLine = ({
  dateFilter,
  totalOrderCount,
  totalOrderAmount,
  totalOrdersShipped,
  totalProductsCount
}: IProps) => {
  const cardData = [
    {
      title: `Toplam Sipariş Sayısı`,
      href: '/order-management/orders',
      value: totalOrderCount,
      icon: <ListOrdered className="w-4 h-4 " />
    },
    {
      title: `Toplam Sipariş Tutarı`,
      href: '/order-management/orders',
      value: `${totalOrderAmount} TL`,
      icon: <Briefcase className="w-4 h-4" />
    },
    {
      title: 'Kargolanan Paket Adedi',
      href: '/order-management/packages',
      value: totalOrdersShipped,
      icon: <Package className="w-4 h-4" />
    },
    {
      title: 'Toplam Ürün Sayısı',
      href: '/product-management',
      value: totalProductsCount,
      icon: <Calculator className="w-4 h-4" />
    }
  ];
  return (
    <div className="grid gap-4 pb-2 md:grid-cols-2 xl:grid-cols-4">
      {cardData.map((card, index) => (
        <Link key={index} href={card.href || '#'}>
          <Card className="relative">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">
                {card.title}{' '}
                {index !== 3 && (
                  <Badge className="ms-1">
                    {getDateRange(dateFilter).value}
                  </Badge>
                )}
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

export default FirstCardLine;
