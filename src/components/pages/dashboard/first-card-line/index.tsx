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
  const cardData = [
    {
      title: `Toplam Ürün Sayısı`,
      // href: '/order-management/orders',
      value: totalProductCount,
      icon: <ListOrdered className="w-4 h-4 " />
    },
    {
      title: `Yeni eklenen ürün (Son 7gün)`,
      // href: '/order-management/orders',
      value: lastSevenDaysProductCount,
      icon: <Briefcase className="w-4 h-4" />
    },
    {
      title: 'Toplam marka sayısı.',
      // href: '/order-management/packages',
      value: totalBrandCount,
      icon: <Package className="w-4 h-4" />
    },
    {
      title: 'Resimsiz ürün sayısı',
      // href: '/product-management',
      value: productsWithoutMediaCount,
      icon: <Calculator className="w-4 h-4" />
    }
  ];
  return (
    <div className="grid gap-4 pb-2 md:grid-cols-2 xl:grid-cols-4">
      {cardData.map((card, index) => (
        <Link key={index} href={'#'}>
          <Card className="relative">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium flex flex-col items-start gap-2">
                {card.title}{' '}
                <Badge className="ms-1">{getDateRange(dateFilter).value}</Badge>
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
