import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Download, Clock } from 'lucide-react';
import jsPDF from 'jspdf';
import { generateRanking } from '@/lib/rankingUtils';
import RankingTable from '@/components/admin/RankingTable';
import SalesChart from '@/components/admin/SalesChart';
import StoreManagement from '@/components/admin/StoreManagement';
import GoalConfiguration from '@/components/admin/GoalConfiguration';
import SellerManagement from '@/components/admin/SellerManagement';
import AccountManagement from '@/components/admin/AccountManagement';

const toLocalDateString = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stores, setStores] = useState([]);
  const [allGoals, setAllGoals] = useState([]);
  const [allGoalSnapshots, setAllGoalSnapshots] = useState([]);
  const [allSales, setAllSales] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('dashboard');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isMasterAdmin, setIsMasterAdmin] = useState(false);

  // Filtros de data/hora
  const now = new Date();
  const [filterDate, setFilterDate] = useState(toLocalDateString(now));
  const [filterHour, setFilterHour] = useState(now.getHours());

  useEffect(() => {
    // Verificar token local
    const token = localStorage.getItem('adminToken');
    const expiresAt = localStorage.getItem('adminTokenExpires');
    const isMaster = localStorage.getItem('adminMaster') === 'true';
    const hasValidToken = token && expiresAt && Date.now() < parseInt(expiresAt);

    if (hasValidToken) {
      setIsAuthorized(true);
      setIsMasterAdmin(isMaster);
      loadData();
    } else {
      navigate('/login-admin');
      return;
    }

    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  // Recarrega dados do banco quando troca para aba dashboard (pega metas recém-salvas)
  useEffect(() => {
    if (tab === 'dashboard') {
      loadData();
    }
  }, [tab]);

  // Recalcula ranking sempre que filtros ou dados mudam
  // Para a data filtrada, usa HourlyGoal se existir, senão usa GoalSnapshot como fallback
  useEffect(() => {
    const refDate = new Date(`${filterDate}T${String(filterHour).padStart(2, '0')}:59:59`);
    const hasActiveGoals = allGoals.some(g => (g.startDate || '').substring(0, 10) === filterDate);
    const goalsToUse = hasActiveGoals
      ? allGoals
      : allGoalSnapshots.map(s => ({ ...s, startDate: s.date }));
    const rankedStores = generateRanking(stores, goalsToUse, allSales, refDate);
    setRanking(rankedStores);
  }, [filterDate, filterHour, stores, allGoals, allGoalSnapshots, allSales]);

  const loadData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        navigate('/login-admin');
        return;
      }
      const response = await base44.functions.invoke('adminGetData', { adminToken: token });
      if (response.data.error) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminTokenExpires');
        localStorage.removeItem('adminMaster');
        navigate('/login-admin');
        return;
      }
      setStores(response.data.stores || []);
      setAllGoals(response.data.goals || []);
      setAllGoalSnapshots(response.data.goalSnapshots || []);
      setAllSales(response.data.sales || []);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminTokenExpires');
      localStorage.removeItem('adminMaster');
      navigate('/login-admin');
    } finally {
      setLoading(false);
    }
  };

  const isLiveView = filterDate === toLocalDateString(now) && filterHour === now.getHours();

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 10;
    let yPos = 15;

    // Cabeçalho
    doc.setFontSize(16);
    doc.text('Relatório de Desempenho de Lojas', margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.text(`Data: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}`, margin, yPos);
    yPos += 8;

    // Tabela de ranking
    doc.setFontSize(11);
    doc.text('Ranking de Lojas', margin, yPos);
    yPos += 6;

    const headers = ['Pos.', 'Loja', 'Vendidos', 'Meta', 'Saldo', 'Status'];
    const rows = ranking.map((store, idx) => [
      String(idx + 1),
      store.name.substring(0, 20),
      String(store.accumulatedSales),
      String(store.accumulatedGoal),
      String(store.balance),
      store.status === 'surplus' ? 'Superávit' : 'Déficit'
    ]);

    const colWidths = [10, 50, 25, 25, 25, 30];
    let tableYPos = yPos;

    // Headers
    doc.setFontSize(9);
    doc.setFont(undefined, 'bold');
    let xPos = margin;
    headers.forEach((header, i) => {
      doc.text(header, xPos, tableYPos);
      xPos += colWidths[i];
    });
    tableYPos += 6;

    // Rows
    doc.setFont(undefined, 'normal');
    rows.forEach((row) => {
      let rowXPos = margin;
      row.forEach((cell, i) => {
        doc.text(String(cell), rowXPos, tableYPos);
        rowXPos += colWidths[i];
      });
      tableYPos += 6;
      
      if (tableYPos > doc.internal.pageSize.getHeight() - 10) {
        doc.addPage();
        tableYPos = 15;
      }
    });

    doc.save(`relatorio-lojas-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminTokenExpires');
    localStorage.removeItem('adminMaster');
    navigate('/login-admin');
  };

  if (!isAuthorized || loading) {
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
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary">CartãoTrack - Admin</h1>
          <Button variant="ghost" onClick={handleLogout} className="gap-2 text-destructive hover:text-destructive">
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6 border-b border-border">
          <Button
            variant={tab === 'dashboard' ? 'default' : 'ghost'}
            onClick={() => setTab('dashboard')}
            className="rounded-none border-b-2 border-transparent hover:border-border"
          >
            Dashboard
          </Button>
          <Button
            variant={tab === 'stores' ? 'default' : 'ghost'}
            onClick={() => setTab('stores')}
            className="rounded-none border-b-2 border-transparent hover:border-border"
          >
            Lojas
          </Button>
          <Button
            variant={tab === 'goals' ? 'default' : 'ghost'}
            onClick={() => setTab('goals')}
            className="rounded-none border-b-2 border-transparent hover:border-border"
          >
            Metas
          </Button>
          <Button
            variant={tab === 'sellers' ? 'default' : 'ghost'}
            onClick={() => setTab('sellers')}
            className="rounded-none border-b-2 border-transparent hover:border-border"
          >
            Vendedores
          </Button>
          {isMasterAdmin && (
            <Button
              variant={tab === 'accounts' ? 'default' : 'ghost'}
              onClick={() => setTab('accounts')}
              className="rounded-none border-b-2 border-transparent hover:border-border"
            >
              Gerenciar Contas
            </Button>
          )}
        </div>

        {/* Dashboard Tab */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">Ranking de Lojas</h2>
                {isLiveView && (
                  <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 border border-green-300 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    Ao vivo
                  </span>
                )}
              </div>
              <Button 
                onClick={handleExportPDF}
                variant="outline"
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Exportar PDF
              </Button>
            </div>

            {/* Filtros de data e hora */}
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
                   {Array.from({ length: 12 }, (_, i) => i + 11).map(i => (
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
                Exibindo: {new Date(`${filterDate}T12:00:00`).toLocaleDateString('pt-BR')} até {String(filterHour).padStart(2, '0')}:59
              </p>
            </div>

            <RankingTable ranking={ranking} allSales={allSales} filterDate={filterDate} filterHour={filterHour} />
            <SalesChart sales={allSales} goals={(() => {
              const hasActive = allGoals.some(g => (g.startDate || '').substring(0, 10) === filterDate);
              return hasActive ? allGoals : allGoalSnapshots.map(s => ({ ...s, startDate: s.date }));
            })()} filterDate={filterDate} />
          </div>
        )}

        {/* Stores Tab */}
        {tab === 'stores' && (
          <StoreManagement stores={stores} onStoresChange={setStores} />
        )}

        {/* Goals Tab */}
        {tab === 'goals' && (
          <GoalConfiguration stores={stores} onGoalsChange={loadData} />
        )}

        {/* Sellers Tab */}
        {tab === 'sellers' && (
          <SellerManagement stores={stores} />
        )}

        {/* Accounts Tab - master admin only */}
        {tab === 'accounts' && isMasterAdmin && (
          <AccountManagement />
        )}
      </div>
    </div>
  );
}