import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, UserPlus } from 'lucide-react';

export default function StoreSellerManager({ store }) {
  const [sellers, setSellers] = useState([]);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSellers();
  }, [store?.id]);

  const loadSellers = async () => {
    if (!store?.id) return;
    const data = await base44.entities.Seller.filter({ storeId: store.id });
    setSellers(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setLoading(true);
    await base44.entities.Seller.create({
      storeId: store.id,
      storeName: store.name,
      name: newName.trim(),
      isActive: true
    });
    setNewName('');
    await loadSellers();
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Remover este associado?')) return;
    await base44.entities.Seller.delete(id);
    await loadSellers();
  };

  return (
    <div className="space-y-4">
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Cadastrar Associado</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex gap-3 items-end">
            <div className="flex-1">
              <Label>Nome do Associado</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex: João Silva"
                className="mt-1"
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
          <CardTitle>Associados Cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          {sellers.length === 0 ? (
            <p className="text-muted-foreground text-sm">Nenhum associado cadastrado</p>
          ) : (
            <div className="space-y-2">
              {sellers.map(seller => (
                <div key={seller.id} className="flex justify-between items-center px-3 py-2 border border-border rounded-lg">
                  <span className="text-sm font-medium">{seller.name}</span>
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}