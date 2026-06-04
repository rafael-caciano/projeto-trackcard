import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2 } from 'lucide-react';

export default function SaleForm({ store, onSaleAdded }) {
  const [sellers, setSellers] = useState([]);
  const [formData, setFormData] = useState({
    sellerName: '',
    clientName: '',
    limitReleased: '',
    amountUsed: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (store?.id) {
      base44.entities.Seller.filter({ storeId: store.id, isActive: true })
        .then(setSellers)
        .catch(console.error);
    }
  }, [store?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await base44.entities.Sale.create({
        storeId: store.id,
        storeName: store.name,
        sellerName: formData.sellerName,
        clientName: formData.clientName,
        limitReleased: parseFloat(formData.limitReleased),
        amountUsed: parseFloat(formData.amountUsed),
        saleDate: new Date().toISOString()
      });

      setFormData({ sellerName: '', clientName: '', limitReleased: '', amountUsed: '' });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      onSaleAdded?.();
    } catch (err) {
      console.error('Erro ao registrar venda:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border border-border">
      <CardHeader>
        <CardTitle>Registrar Nova Venda</CardTitle>
      </CardHeader>
      
      <CardContent>
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700 text-sm">
            <CheckCircle2 className="w-4 h-4" />
            Venda registrada com sucesso!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="sellerName">Nome do Vendedor</Label>
            {sellers.length > 0 ? (
              <select
                id="sellerName"
                value={formData.sellerName}
                onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-border rounded-md bg-background text-sm"
                required
              >
                <option value="">Selecione o vendedor</option>
                {sellers.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            ) : (
              <Input
                id="sellerName"
                value={formData.sellerName}
                onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
                placeholder="Ex: João Silva"
                required
              />
            )}
          </div>

          <div>
            <Label htmlFor="clientName">Nome do Cliente</Label>
            <Input
              id="clientName"
              value={formData.clientName}
              onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
              placeholder="Ex: Maria Santos"
              required
            />
          </div>

          <div>
            <Label htmlFor="limitReleased">Valor de Limite Liberado (R$)</Label>
            <Input
              id="limitReleased"
              type="number"
              min="0"
              step="0.01"
              value={formData.limitReleased}
              onChange={(e) => setFormData({ ...formData, limitReleased: e.target.value })}
              placeholder="Ex: 5000.00"
              required
            />
          </div>

          <div>
            <Label htmlFor="amountUsed">Valor Utilizado no Dia (R$)</Label>
            <Input
              id="amountUsed"
              type="number"
              min="0"
              step="0.01"
              value={formData.amountUsed}
              onChange={(e) => setFormData({ ...formData, amountUsed: e.target.value })}
              placeholder="Ex: 500.00"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90"
          >
            {loading ? 'Registrando...' : 'Registrar Venda'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}