import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy } from 'lucide-react';

export default function SellerRanking({ sales }) {
  // Agrupa vendas por vendedor e conta
  const ranking = Object.values(
    sales.reduce((acc, sale) => {
      const name = sale.sellerName;
      if (!acc[name]) acc[name] = { name, count: 0 };
      acc[name].count++;
      return acc;
    }, {})
  ).sort((a, b) => b.count - a.count);

  const medalColors = ['text-yellow-500', 'text-gray-400', 'text-amber-600'];

  return (
    <Card className="border border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Ranking de Vendedores
        </CardTitle>
      </CardHeader>
      <CardContent>
        {ranking.length === 0 ? (
          <p className="text-muted-foreground text-sm">Nenhuma venda registrada hoje</p>
        ) : (
          <div className="space-y-2">
            {ranking.map((seller, idx) => (
              <div key={seller.name} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <span className={`text-lg font-bold w-6 text-center ${medalColors[idx] || 'text-muted-foreground'}`}>
                    {idx + 1}
                  </span>
                  <span className="font-medium text-sm">{seller.name}</span>
                </div>
                <span className="font-bold text-primary">{seller.count} {seller.count === 1 ? 'venda' : 'vendas'}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}