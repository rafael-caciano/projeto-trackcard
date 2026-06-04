import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, UserPlus } from 'lucide-react';

export default function SellerManagement({ stores }) {
  const [sellers, setSellers] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSellers();
  }, []);

  const loadSellers = async () => {
    const data = await base44.entities.Seller.list();
    setSellers(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedStoreId || !newName.trim()) return;
    setLoading(true);
    const store = stores.find(s => s.id === selectedStoreId);
    await base44.entities.Seller.create({
      storeId: selectedStoreId,
      storeName: store?.name || '',
      name: newName.trim(),
      isActive: true
    });
    setNewName('');
    await loadSellers();
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Remover este vendedor?')) return;
    await base44.entities.Seller.delete(id);
    await loadSellers();
  };

  // Agrupa por loja
  const grouped = sellers.reduce((acc, s) => {
    if (!acc[s.storeId]) acc[s.storeId] = { storeName: s.storeName, sellers: [] };
    acc[s.storeId].sellers.push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Cadastrar Vendedor</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-wrap gap-4 items-end">
            <div>
              <Label>Loja</Label>
              <select
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                className="mt-1 w-48 px-3 py-2 border border-border rounded-md bg-background text-sm"
                required
              >
                <option value="">Selecione</option>
                {stores.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Nome do Vendedor</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex: João Silva"
                className="mt-1 w-56"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="gap-2">
              <UserPlus className="w-4 h-4" />
              {loading ? 'Salvando...' : 'Adicionar'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Vendedores Cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(grouped).length === 0 ? (
            <p className="text-muted-foreground text-sm">Nenhum vendedor cadastrado</p>
          ) : (
            <div className="space-y-4">
              {Object.values(grouped).map(group => (
                <div key={group.storeName}>
                  <p className="font-semibold text-sm mb-2 text-primary">{group.storeName}</p>
                  <div className="space-y-1">
                    {group.sellers.map(seller => (
                      <div key={seller.id} className="flex justify-between items-center px-3 py-2 border border-border rounded-lg">
                        <span className="text-sm">{seller.name}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(seller.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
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