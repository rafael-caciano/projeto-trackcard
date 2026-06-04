import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingCart, BarChart3, Lock, Zap } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <ShoppingCart className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-primary">CartãoTrack</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/login-admin')}>
              Admin
            </Button>
            <Button onClick={() => navigate('/store-login')}>
              Loja
            </Button>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-4 py-20 text-center space-y-6">
        <h2 className="text-5xl font-bold text-primary">
          Monitore suas vendas em tempo real
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Sistema completo de gestão de vendas de cartão de crédito para redes com múltiplas lojas. 
          Registre vendas, acompanhe metas horárias e compare desempenho.
        </p>
        <div className="flex gap-4 justify-center pt-6">
          <Button
            size="lg"
            onClick={() => navigate('/store-login')}
            className="gap-2">
            
            <ShoppingCart className="w-4 h-4" />
            Acessar como Loja
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => navigate('/login-admin')}
            className="gap-2">
            
            <Lock className="w-4 h-4" />
            Painel Admin
          </Button>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-8 text-center space-y-4">
              <div className="p-3 bg-primary/10 rounded-lg w-fit mx-auto">
                <ShoppingCart className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Registro Simples</h3>
              <p className="text-sm text-muted-foreground">
                Registre vendas com as 4 informações essenciais: vendedor, cliente, limite e valor utilizado.
              </p>
            </CardContent>
          </Card>

          <Card className="border border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-8 text-center space-y-4">
              <div className="p-3 bg-primary/10 rounded-lg w-fit mx-auto">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Ranking ao Vivo</h3>
              <p className="text-sm text-muted-foreground">
                Veja todas as lojas classificadas por desempenho em relação às metas horárias.
              </p>
            </CardContent>
          </Card>

          <Card className="border border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-8 text-center space-y-4">
              <div className="p-3 bg-primary/10 rounded-lg w-fit mx-auto">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Relatórios</h3>
              <p className="text-sm text-muted-foreground">
                Exporte relatórios em PDF ou Excel com ranking completo e comparativo de metas.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Demo Credentials */}
      <div className="bg-secondary border-t border-border">
        















































        
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-card py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground space-y-2">
          <p>CartãoTrack © 2026 - Sistema de Gestão de Vendas de Cartão de Crédito</p>
          <div className="flex gap-4 justify-center">
            <Link to="/about" className="hover:text-primary transition-colors">Sobre</Link>
            <Link to="/contact" className="hover:text-primary transition-colors">Contato</Link>
          </div>
        </div>
      </div>
    </div>);

}