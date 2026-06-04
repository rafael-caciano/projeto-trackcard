import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, History, Settings } from 'lucide-react';
import StoreSalesHistory from './StoreSalesHistory';

export default function StoreManagement({ stores, onStoresChange }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [subTab, setSubTab] = useState('historico');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const getToken = () => localStorage.getItem('adminToken');

  const handleAddStore = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await base44.functions.invoke('adminManageStore', {
        adminToken: getToken(),
        action: 'create',
        storeData: { name: formData.name, email: formData.email, password: formData.password, isActive: true }
      });
      onStoresChange([...stores, res.data.store]);
      setFormData({ name: '', email: '', password: '' });
      setShowForm(false);
    } catch (err) {
      console.error('Erro ao criar loja:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStore = async (id) => {
    if (!confirm('Confirmar exclusão desta loja?')) return;
    try {
      await base44.functions.invoke('adminManageStore', {
        adminToken: getToken(),
        action: 'delete',
        storeId: id
      });
      onStoresChange(stores.filter(s => s.id !== id));
    } catch (err) {
      console.error('Erro ao deletar loja:', err);
    }
  };

  if (selectedStore) {
    return <StoreSalesHistory store={selectedStore} onBack={() => setSelectedStore(null)} />;
  }

  return (
    <Card className="border border-border">
      <CardHeader className="flex justify-between items-center">
        <CardTitle>Gerenciamento de Lojas</CardTitle>
        <Button 
          onClick={() => setShowForm(!showForm)} 
          size="sm"
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Nova Loja
        </Button>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {showForm && (
          <form onSubmit={handleAddStore} className="p-4 bg-secondary rounded-lg space-y-3 border border-border">
            <div>
              <Label htmlFor="name">Nome da Loja</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Ex: Loja Centro"
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Email de Acesso</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="Ex: loja@email.com"
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Senha de acesso"
                required
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? 'Criando...' : 'Criar Loja'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowForm(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}

        {/* Sub-abas */}
        <div className="flex gap-1 border-b border-border mb-2">
          <button
            onClick={() => setSubTab('historico')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${subTab === 'historico' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            <span className="flex items-center gap-1"><History className="w-4 h-4" />Histórico de Vendas</span>
          </button>
          <button
            onClick={() => setSubTab('gerenciar')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${subTab === 'gerenciar' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            <span className="flex items-center gap-1"><Settings className="w-4 h-4" />Gerenciar Lojas</span>
          </button>
        </div>

        {/* Aba Histórico de Vendas */}
        {subTab === 'historico' && (
          <div className="space-y-2">
            {stores.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhuma loja cadastrada</p>
            ) : (
              stores.map(store => (
                <div key={store.id} className="flex justify-between items-center p-3 border border-border rounded-lg">
                  <div>
                    <p className="font-medium" translate="no">{store.name}</p>
                    <p className="text-xs text-muted-foreground">{store.email}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedStore(store)}
                    className="gap-1 text-muted-foreground hover:text-primary"
                  >
                    <History className="w-4 h-4" />
                    Ver Histórico
                  </Button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Aba Gerenciar Lojas */}
        {subTab === 'gerenciar' && (
          <div className="space-y-2">
            {stores.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhuma loja cadastrada</p>
            ) : (
              stores.map(store => (
                <div key={store.id} className="flex justify-between items-center p-3 border border-border rounded-lg">
                  <div>
                    <p className="font-medium" translate="no">{store.name}</p>
                    <p className="text-xs text-muted-foreground">{store.email}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteStore(store.id)}
                    className="gap-1 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                    Excluir
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}