import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Mail, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function Contact() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="p-2 bg-primary rounded-lg">
              <ShoppingCart className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-primary">CartãoTrack</h1>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link to="/about" className="hover:text-primary transition-colors">Sobre</Link>
            <Link to="/contact" className="hover:text-primary transition-colors font-medium text-primary">Contato</Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-16 flex-1">
        <h1 className="text-4xl font-bold text-primary mb-4">Contato</h1>
        <p className="text-muted-foreground mb-10">
          Entre em contato conosco para suporte, dúvidas ou informações sobre o CartãoTrack.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-6 flex gap-4 items-start">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">E-mail</h3>
                <p className="text-sm text-muted-foreground mb-2">Para suporte e informações gerais:</p>
                <a
                  href="mailto:contato@cartaotrack.com.br"
                  className="text-primary hover:underline text-sm font-mono"
                >
                  contato@cartaotrack.com.br
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-6 flex gap-4 items-start">
              <div className="p-2 bg-primary/10 rounded-lg">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Suporte</h3>
                <p className="text-sm text-muted-foreground mb-2">Problemas técnicos ou dúvidas de uso:</p>
                <a
                  href="mailto:suporte@cartaotrack.com.br"
                  className="text-primary hover:underline text-sm font-mono"
                >
                  suporte@cartaotrack.com.br
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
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
    </div>
  );
}