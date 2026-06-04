import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock } from 'lucide-react';

const toLocalDateString = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function StoreSalesHistory({ store, onBack }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const [filterDate, setFilterDate] = useState(toLocalDateString(now));
  const [filterHour, setFilterHour] = useState(now.getHours());

  useEffect(() => {
    loadSales();
  }, [store?.id]);

  const loadSales = async () => {
    setLoading(true);
    const data = await base44.entities.Sale.filter({ storeId: store.id });
    setSales(data);
    setLoading(false);
  };

  const filteredSales = sales.filter(s => {
    const saleDate = new Date(s.saleDate);
    const saleDateStr = toLocalDateString(saleDate);
    const saleHour = saleDate.getHours();
    return saleDateStr === filterDate && saleHour <= filterHour;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
        <h2 className="text-lg font-semibold">{store.name} — Histórico de Vendas</h2>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-end gap-4 p-4 bg-secondary rounded-lg border border-border">
        <Clock className="w-4 h-4 text-muted-foreground mb-1 shrink-0" />
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Data</label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-3 py-1.5 border border-border rounded-md bg-background text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Hora (acumulado até)</label>
          <select
            value={filterHour}
            onChange={(e) => setFilterHour(parseInt(e.target.value))}
            className="px-3 py-1.5 border border-border rounded-md bg-background text-sm"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i} value={i}>{String(i).padStart(2, '0')}:00</option>
            ))}
          </select>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => { setFilterDate(toLocalDateString(now)); setFilterHour(now.getHours()); }}
        >
          Agora
        </Button>
        <p className="text-xs text-muted-foreground ml-auto">
          {new Date(`${filterDate}T12:00:00`).toLocaleDateString('pt-BR')} até {String(filterHour).padStart(2, '0')}:59
        </p>
      </div>

      {/* Resumo de conversão */}
      {filteredSales.length > 0 && (() => {
        const total = filteredSales.length;
        const usaram = filteredSales.filter(s => s.amountUsed && s.amountUsed > 0).length;
        const naoUsaram = total - usaram;
        const pct = Math.round((usaram / total) * 100);
        return (
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 bg-secondary rounded-lg border border-border text-center">
              <p className="text-2xl font-bold text-primary">{total}</p>
              <p className="text-xs text-muted-foreground mt-1">Total de Cartões</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200 text-center">
              <p className="text-2xl font-bold text-green-700">{usaram}</p>
              <p className="text-xs text-green-600 mt-1">Ativados</p>
            </div>
            <div className="p-4 bg-secondary rounded-lg border border-border text-center">
              <p className="text-2xl font-bold text-primary">{pct}%</p>
              <p className="text-xs text-muted-foreground mt-1">Taxa de ativação</p>
            </div>
          </div>
        );
      })()}

      <Card className="border border-border">
        <CardHeader>
          <CardTitle className="text-base">
            {filteredSales.length} venda{filteredSales.length !== 1 ? 's' : ''} encontrada{filteredSales.length !== 1 ? 's' : ''}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Carregando...</p>
          ) : filteredSales.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma venda no período selecionado</p>
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {filteredSales.map(sale => (
                <div key={sale.id} className="p-3 border border-border rounded-lg text-sm">
                  <div className="flex justify-between mb-1">
                    <p className="font-medium">{sale.sellerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(sale.saleDate).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">Cliente: {sale.clientName}</p>
                  <div className="flex justify-between text-xs">
                    <span>Limite: R$ {sale.limitReleased?.toFixed(2)}</span>
                    <span className={!sale.amountUsed || sale.amountUsed === 0 ? 'text-red-600 font-medium' : ''}>
                      Utilizado: R$ {sale.amountUsed?.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}