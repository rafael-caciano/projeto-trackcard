import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, ShoppingCart, Target, TrendingUp } from 'lucide-react';
import SaleForm from '@/components/store/SaleForm';
import SellerRanking from '@/components/store/SellerRanking';
import StoreSellerManager from '@/components/store/StoreSellerManager';
import { calculateAccumulatedGoal, calculateAccumulatedSales } from '@/lib/rankingUtils';
import StoreSalesChart from '@/components/store/StoreSalesChart';

export default function StoreDashboard() {
  const [store, setStore] = useState(null);
  const [hourlyGoals, setHourlyGoals] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('vendas');
  const [stats, setStats] = useState({
    accumulatedSales: 0,
    accumulatedGoal: 0,
    balance: 0,
    activationRate: 0
  });

  const storeAuth = JSON.parse(localStorage.getItem('storeAuth') || '{}');

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const response = await base44.functions.invoke('storeGetData', { storeId: storeAuth.id });
      const data = response.data;

      if (data.error) {
        console.error('Erro ao carregar dados da loja:', data.error);
        setLoading(false);
        return;
      }

      setStore(data.store);
      setHourlyGoals(data.goals);
      setSales(data.sales);

      const accumulatedGoal = calculateAccumulatedGoal(data.goals, new Date());
      const accumulatedSales = calculateAccumulatedSales(data.sales, new Date());

      const today = new Date();
      const todaySalesData = data.sales.filter(s => new Date(s.saleDate).toDateString() === today.toDateString());
      const activatedCards = todaySalesData.filter(s => s.amountUsed && s.amountUsed !== 0).length;
      const activationRate = todaySalesData.length > 0 ? Math.round((activatedCards / todaySalesData.length) * 100) : 0;

      setStats({
        accumulatedSales,
        accumulatedGoal,
        balance: accumulatedSales - accumulatedGoal,
        activationRate
      });
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('storeAuth');
    window.location.href = '/store-login';
  };

  const todaySales = sales.filter(s => {
    const saleDate = new Date(s.saleDate);
    const today = new Date();
    return saleDate.toDateString() === today.toDateString();
  });

  if (loading || !store) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-2xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">{store.name}</h1>
            <p className="text-sm text-muted-foreground">CartãoTrack - Sistema de Vendas</p>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="gap-2 text-destructive hover:text-destructive">
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Stats Cards - sempre visíveis */}
        <div className="grid grid-cols-4 gap-4">
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="text-center">
                <ShoppingCart className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Cartões Vendidos</p>
                <p className="text-3xl font-bold text-primary">{stats.accumulatedSales}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="text-center">
                <Target className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Meta Hora</p>
                <p className="text-3xl font-bold text-blue-600">{stats.accumulatedGoal}</p>
              </div>
            </CardContent>
          </Card>

          <Card className={`border ${stats.balance >= 0 ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            <CardContent className="pt-6">
              <div className="text-center">
                <TrendingUp className={`w-6 h-6 mx-auto mb-2 ${stats.balance >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                <p className="text-sm text-muted-foreground">Saldo</p>
                <p className={`text-3xl font-bold ${stats.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {stats.balance > 0 ? '+' : ''}{stats.balance}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className={`border ${stats.activationRate < 85 ? 'border-red-200 bg-red-50' : stats.activationRate < 90 ? 'border-yellow-200 bg-yellow-50' : 'border-green-200 bg-green-50'}`}>
            <CardContent className="pt-6">
              <div className="text-center">
                <TrendingUp className={`w-6 h-6 mx-auto mb-2 ${stats.activationRate < 85 ? 'text-red-600' : stats.activationRate < 90 ? 'text-yellow-600' : 'text-green-600'}`} />
                <p className="text-sm text-muted-foreground">Ativação</p>
                <p className={`text-3xl font-bold ${stats.activationRate < 85 ? 'text-red-600' : stats.activationRate < 90 ? 'text-yellow-600' : 'text-green-600'}`}>
                  {stats.activationRate}%
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border">
          <Button
            variant={tab === 'vendas' ? 'default' : 'ghost'}
            onClick={() => setTab('vendas')}
            className="rounded-none border-b-2 border-transparent"
          >
            Registrar Venda
          </Button>
          <Button
            variant={tab === 'historico' ? 'default' : 'ghost'}
            onClick={() => setTab('historico')}
            className="rounded-none border-b-2 border-transparent"
          >
            Histórico
          </Button>
          <Button
            variant={tab === 'associados' ? 'default' : 'ghost'}
            onClick={() => setTab('associados')}
            className="rounded-none border-b-2 border-transparent"
          >
            Associados
          </Button>
        </div>

        {/* Tab: Registrar Venda */}
        {tab === 'vendas' && (
          <div className="space-y-6">
            <StoreSalesChart sales={sales} goals={hourlyGoals} />
            <SaleForm store={store} onSaleAdded={loadData} />
            <SellerRanking sales={todaySales} />
          </div>
        )}

        {/* Tab: Histórico */}
        {tab === 'historico' && (
          <Card className="border border-border">
            <CardHeader>
              <CardTitle>Histórico de Vendas do Dia</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {todaySales.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Nenhuma venda registrada hoje</p>
                ) : (
                  todaySales.map(sale => (
                    <div key={sale.id} className="p-3 border border-border rounded-lg text-sm">
                      <div className="flex justify-between mb-1">
                        <p className="font-medium">{sale.sellerName}</p>
                        <p className="text-xs text-muted-foreground">{new Date(sale.saleDate).toLocaleTimeString('pt-BR')}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">Cliente: {sale.clientName}</p>
                      <div className="flex justify-between text-xs">
                        <span>Limite: R$ {sale.limitReleased.toFixed(2)}</span>
                        <span className={!sale.amountUsed || sale.amountUsed === 0 ? 'text-red-600 font-medium' : ''}>
                          Utilizado: R$ {sale.amountUsed.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tab: Associados */}
        {tab === 'associados' && (
          <StoreSellerManager store={store} />
        )}
      </div>
    </div>
  );
}