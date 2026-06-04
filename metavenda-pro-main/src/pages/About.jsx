import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function About() {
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
            <Link to="/about" className="hover:text-primary transition-colors font-medium text-primary">Sobre</Link>
            <Link to="/contact" className="hover:text-primary transition-colors">Contato</Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-16 flex-1">
        <h1 className="text-4xl font-bold text-primary mb-8">Sobre o CartãoTrack</h1>

        <div className="space-y-6 text-muted-foreground leading-relaxed">
          <p>
            O <strong className="text-foreground">CartãoTrack</strong> é um sistema completo de gestão e monitoramento de vendas de cartão de crédito desenvolvido para redes varejistas com múltiplas lojas. Nossa plataforma foi criada para resolver um problema muito comum no varejo: a dificuldade de acompanhar o desempenho de cada ponto de venda em tempo real, de forma centralizada e eficiente.
          </p>
          <p>
            Com o CartãoTrack, gestores e administradores conseguem definir metas horárias por loja, acompanhar o ranking de desempenho ao vivo, e identificar rapidamente quais lojas estão acima ou abaixo da meta esperada. O sistema calcula automaticamente a porcentagem de ativação de cada unidade, facilitando a tomada de decisão no dia a dia.
          </p>
          <p>
            Para os gerentes de cada loja, disponibilizamos um painel exclusivo onde é possível registrar vendas, acompanhar o progresso em relação às metas, visualizar o histórico de transações e gerenciar a equipe de vendedores. Tudo isso em uma interface simples e intuitiva, acessível de qualquer dispositivo.
          </p>
          <p>
            O CartãoTrack é construído e mantido por uma equipe dedicada ao desenvolvimento de soluções tecnológicas para o varejo brasileiro. Nossa missão é transformar dados de vendas em insights acionáveis, ajudando redes de lojas a atingirem suas metas com mais consistência e eficiência.
          </p>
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