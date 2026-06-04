import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown } from 'lucide-react';

const toLocalDateString = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function RankingTable({ ranking, allSales = [], filterDate, filterHour }) {
  const totalSales = ranking.reduce((sum, s) => sum + s.accumulatedSales, 0);
  const totalGoal = ranking.reduce((sum, s) => sum + s.accumulatedGoal, 0);
  const totalBalance = totalSales - totalGoal;

  // Calcula ativação global com base nos filtros de data/hora
  const filteredAllSales = allSales.filter(s => {
    const saleDate = new Date(s.saleDate);
    const saleDateStr = toLocalDateString(saleDate);
    const saleHour = saleDate.getHours();
    return saleDateStr === filterDate && saleHour <= filterHour;
  });
  const totalCards = filteredAllSales.length;
  const totalAtivados = filteredAllSales.filter(s => s.amountUsed && s.amountUsed > 0).length;
  const taxaAtivacao = totalCards > 0 ? Math.round((totalAtivados / totalCards) * 100) : 0;

  return (
    <div className="space-y-4">
    {/* Cards de ativação global */}
    <div className="grid grid-cols-3 gap-3">
      <div className="p-4 bg-secondary rounded-lg border border-border text-center">
        <p className="text-2xl font-bold text-primary">{totalCards}</p>
        <p className="text-xs text-muted-foreground mt-1">Total de Cartões</p>
      </div>
      <div className="p-4 bg-green-50 rounded-lg border border-green-200 text-center">
        <p className="text-2xl font-bold text-green-700">{totalAtivados}</p>
        <p className="text-xs text-green-600 mt-1">Ativados</p>
      </div>
      <div className="p-4 bg-secondary rounded-lg border border-border text-center">
        <p className="text-2xl font-bold text-primary">{taxaAtivacao}%</p>
        <p className="text-xs text-muted-foreground mt-1">Taxa de ativação</p>
      </div>
    </div>
    <Card className="border border-border">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Ranking de Lojas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-4 font-semibold">Posição</th>
                <th className="text-left py-2 px-4 font-semibold">Loja</th>
                <th className="text-center py-2 px-4 font-semibold">Cartões Vendidos</th>
                <th className="text-center py-2 px-4 font-semibold">Flash Hora</th>
                <th className="text-center py-2 px-4 font-semibold">Saldo</th>
                <th className="text-center py-2 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((store, index) => (
                <tr key={store.id} className="border-b border-border hover:bg-secondary/50 transition">
                  <td className="py-3 px-4 font-semibold text-primary">{index + 1}</td>
                  <td className="py-3 px-4" translate="no">{store.name}</td>
                  <td className="text-center py-3 px-4 font-medium">{store.accumulatedSales}</td>
                  <td className="text-center py-3 px-4 font-medium">{store.accumulatedGoal}</td>
                  <td className={`text-center py-3 px-4 font-bold ${store.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {store.balance > 0 ? '+' : ''}{store.balance}
                  </td>
                  <td className="text-center py-3 px-4">
                    <Badge className={store.status === 'surplus' ? 'bg-green-100 text-green-700 border-green-300' : 'bg-red-100 text-red-700 border-red-300'}>
                      <div className="flex items-center gap-1">
                        {store.status === 'surplus' ? (
                          <>
                            <TrendingUp className="w-3 h-3" />
                            Superávit
                          </>
                        ) : (
                          <>
                            <TrendingDown className="w-3 h-3" />
                            Déficit
                          </>
                        )}
                      </div>
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border bg-secondary/50 font-bold">
                <td className="py-3 px-4" colSpan={2}>TOTAL</td>
                <td className="text-center py-3 px-4">{totalSales}</td>
                <td className="text-center py-3 px-4">{totalGoal}</td>
                <td className={`text-center py-3 px-4 ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalBalance > 0 ? '+' : ''}{totalBalance}
                </td>
                <td className="text-center py-3 px-4">
                  <Badge className={totalBalance >= 0 ? 'bg-green-100 text-green-700 border-green-300' : 'bg-red-100 text-red-700 border-red-300'}>
                    {totalBalance >= 0 ? 'Superávit' : 'Déficit'}
                  </Badge>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </CardContent>
    </Card>
    </div>
  );
}