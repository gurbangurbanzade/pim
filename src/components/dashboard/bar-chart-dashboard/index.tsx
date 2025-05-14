'use client';

import * as React from 'react';
import { getDateRange } from '@/helper/date';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

import { useDailyOrderStatus } from '@/services/dashboard';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';

// Update status colors to match the English keys in the data
const statusColors = {
  CREATED: '#4CAF50',
  PREPARING: '#FFC107',
  SHIPPED: '#2196F3',
  REJECTED: '#F113B8',
  DELIVERED: '#8E44AD',
  CANCELED: '#E74C3C'
};

interface DailyOrderStatus {
  day: string;
  CREATED: number;
  PREPARING: number;
  SHIPPED: number;
  DELIVERED: number;
  CANCELED: number;
  REJECTED: number;
}

interface IProps {
  dateFilter: string;
}

export default function BarChartDashboard({ dateFilter }: IProps) {
  const {
    data: dailyOrderStatus,
    isLoading,
    error
  } = useDailyOrderStatus(
    getDateRange('last-week').startDate,
    getDateRange('last-week').endDate
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Son 7 Günlük Paket Statüleri</CardTitle>
      </CardHeader>
      {dailyOrderStatus && (
        <CardContent className="px-0">
          <ChartContainer config={{}}>
            <AreaChart
              width={800}
              height={400}
              data={dailyOrderStatus as DailyOrderStatus[]}
              margin={{ top: 20, right: 45, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />

              {Object.keys(statusColors).map(status => (
                <Area
                  key={status}
                  type="monotone"
                  dataKey={status}
                  stroke={statusColors[status as keyof typeof statusColors]}
                  fillOpacity={0.3}
                  fill={statusColors[status as keyof typeof statusColors]}
                />
              ))}
            </AreaChart>
          </ChartContainer>
        </CardContent>
      )}
    </Card>
  );
}
