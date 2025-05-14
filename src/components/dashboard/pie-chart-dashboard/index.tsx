'use client';

import * as React from 'react';
import { getDateRange } from '@/helper/date';
import { TrendingUp } from 'lucide-react';
import { Label, Legend, Pie, PieChart } from 'recharts';

import { useTotalWarehouseOrderCount } from '@/services/dashboard';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import Spinner from '@/components/customs/spinner';

const chartConfig = {
  visitors: {
    label: 'Sipariş Tomplam Sayısı'
  },
  chrome: {
    label: 'Chrome',
    color: 'hsl(var(--chart-1))'
  },
  safari: {
    label: 'Safari',
    color: 'hsl(var(--chart-2))'
  },
  firefox: {
    label: 'Firefox',
    color: 'hsl(var(--chart-3))'
  },
  edge: {
    label: 'Edge',
    color: 'hsl(var(--chart-4))'
  },
  other: {
    label: 'Other',
    color: 'hsl(var(--chart-5))'
  }
} satisfies ChartConfig;
const colors = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))'
];

interface IProps {
  dateFilter: string;
}

const PieChartDashboard = ({ dateFilter }: IProps) => {
  const {
    data: totalWarehouseOrderCount,
    isLoading,
    error
  } = useTotalWarehouseOrderCount(
    getDateRange(dateFilter).startDate,
    getDateRange(dateFilter).endDate
  );
  const chartData = React.useMemo(() => {
    return totalWarehouseOrderCount?.map((item, index) => ({
      name: item?.location?.name,
      value: Number(item.packageCount),
      fill: colors[index] // You can customize the fill color as needed
    }));
  }, [totalWarehouseOrderCount]);

  const totalPackages = React.useMemo(() => {
    return chartData?.reduce((acc, curr) => acc + curr.value, 0);
  }, [chartData]);
  if (isLoading) return <Spinner />;
  if (error) return <p>Error loading products.</p>;

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>
          Depo Bazlı Paket Sayısı
          <Badge className="ms-2">{getDateRange(dateFilter).value}</Badge>
        </CardTitle>
      </CardHeader>
      {totalWarehouseOrderCount && (
        <CardContent className="flex-1 pb-0 px-0">
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[300px] w-full md:ps-[100px]">
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={90}
                strokeWidth={4}>
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle">
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-foreground text-3xl font-bold">
                            {totalPackages.toLocaleString()}
                          </tspan>
                          {/* <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 24}
                            className="fill-muted-foreground">
                            Sipariş Tomplam Sayısı
                          </tspan> */}
                        </text>
                      );
                    }
                  }}
                />
              </Pie>
              <Legend verticalAlign="middle" align="right" layout="vertical" />
            </PieChart>
          </ChartContainer>
        </CardContent>
      )}
    </Card>
  );
};

export default PieChartDashboard;
