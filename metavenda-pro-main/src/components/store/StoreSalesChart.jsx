import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const toLocalDateString = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function StoreSalesChart({ sales = [], goals = [] }) {
  const todayStr = toLocalDateString(new Date());

  const data = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return hours.map(hour => {
      const salesCount = sales.filter(s => {
        const d = new Date(s.saleDate);
        return toLocalDateString(d) === todayStr && d.getHours() === hour;
      }).length;

      const goal = goals.find(g => {
        const gDate = g.startDate ? g.startDate.substring(0, 10) : '';
        return gDate === todayStr && g.hour === hour;
      });
      const goalQty = goal ? (goal.quantity || 0) : 0;

      return { hora: `${String(hour).padStart(2, '0')}h`, vendas: salesCount, meta: goalQty };
    }).filter(d => d.vendas > 0 || d.meta > 0);
  }, [sales, goals, todayStr]);

  if (data.length === 0) {
    return (
      <Card className="border border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Vendas vs Meta por Hora</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">Nenhuma venda ou meta registrada hoje.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Vendas vs Meta por Hora</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="hora" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="vendas" name="Vendas" fill="#2563eb" radius={[3, 3, 0, 0]} />
            <Bar dataKey="meta" name="Meta" fill="#e5e7eb" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}