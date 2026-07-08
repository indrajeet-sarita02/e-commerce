'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function AdminReportsPage() {
  const [activeReport, setActiveReport] = useState<string | null>(null);

  const { data: salesData } = useQuery({
    queryKey: ['report-sales'],
    queryFn: () => clientApi.get('reports/sales').json<any>(),
    enabled: activeReport === 'sales',
  });

  const { data: topProductsData } = useQuery({
    queryKey: ['report-top-products'],
    queryFn: () => clientApi.get('reports/top-products').json<any>(),
    enabled: activeReport === 'top-products',
  });

  const reportTypes = [
    { key: 'sales', title: 'Sales Report', description: 'View sales data by date range' },
    { key: 'orders', title: 'Order Report', description: 'Order statistics and trends' },
    { key: 'revenue', title: 'Revenue Report', description: 'Revenue breakdown' },
    { key: 'inventory', title: 'Inventory Report', description: 'Current stock levels' },
    { key: 'tax', title: 'Tax Report', description: 'Tax collected summary' },
    { key: 'top-products', title: 'Top Products', description: 'Best selling products' },
    { key: 'top-customers', title: 'Top Customers', description: 'Highest spending customers' },
    { key: 'coupons', title: 'Coupon Usage', description: 'Coupon redemption stats' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reports</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {reportTypes.map((report) => (
          <Card key={report.title}
            className={`cursor-pointer transition-shadow hover:shadow-md ${activeReport === report.key ? 'ring-2 ring-primary-500' : ''}`}
            onClick={() => setActiveReport(activeReport === report.key ? null : report.key)}
          >
            <CardHeader>
              <CardTitle className="text-base">{report.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500 mb-4">{report.description}</p>
              <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); }}>
                <Download className="h-4 w-4 mr-1" /> Export
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {activeReport === 'sales' && salesData?.data && (
        <Card>
          <CardHeader><CardTitle>Sales Summary</CardTitle></CardHeader>
          <CardContent>
            <pre className="text-sm">{JSON.stringify(salesData.data, null, 2)}</pre>
          </CardContent>
        </Card>
      )}

      {activeReport === 'top-products' && topProductsData?.data && (
        <Card>
          <CardHeader><CardTitle>Top Products</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topProductsData.data.map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-sm border-b pb-2">
                  <span>{item.name || item.product?.name}</span>
                  <span className="font-medium">{formatCurrency(Number(item.revenue || item.total))}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
