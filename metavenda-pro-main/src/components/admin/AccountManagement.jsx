import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, UserPlus, Shield, Eye, EyeOff } from 'lucide-react';

export default function AccountManagement() {
  // Contas júnior (AdminAccount)
  const [juniorAccounts, setJuniorAccounts] = useState([]);
  const [loadingJunior, setLoadingJunior] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  // Convite via plataforma
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  useEffect(() => {
    loadJuniorAccounts();
  }, []);

  const loadJuniorAccounts = async () => {
    try {
      const accounts = await base44.entities.AdminAccount.list();
      setJuniorAccounts(accounts);
    } catch (err) {
      console.error('Erro ao carregar contas júnior:', err);
    } finally {
      setLoadingJunior(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreateSuccess('');
    setCreating(true);
    try {
      await base44.entities.AdminAccount.create({
        email: newEmail,
        password: newPassword,
        name: newName,
        isActive: true
      });
      setCreateSuccess(`Conta criada para ${newEmail}`);
      setNewEmail('');
      setNewName('');
      setNewPassword('');
      await loadJuniorAccounts();
    } catch (err) {
      setCreateError('Erro ao criar conta. Tente novamente.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteJunior = async (id, email) => {
    if (!confirm(`Remover acesso de ${email}?`)) return;
    try {
      await base44.entities.AdminAccount.delete(id);
      setJuniorAccounts(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      alert('Erro ao remover conta.');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteError('');
    setInviteSuccess('');
    setInviting(true);
    try {
      await base44.users.inviteUser(inviteEmail, 'admin');
      setInviteSuccess(`Convite enviado para ${inviteEmail}`);
      setInviteEmail('');
    } catch (err) {
      setInviteError('Erro ao convidar usuário. Verifique o email e tente novamente.');
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Criar Nova Conta */}
      <Card className="border border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Criar Nova Conta
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Cadastre um email e senha para acesso de administrador júnior. O login é feito em <strong>/login-admin</strong> na aba "Admin Júnior".
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Nome (opcional)</Label>
                <Input
                  type="text"
                  placeholder="Nome do administrador"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="email@exemplo.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label>Senha</Label>
              <div className="relative mt-1">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Senha de acesso"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" disabled={creating} className="gap-2">
              <UserPlus className="w-4 h-4" />
              {creating ? 'Criando...' : 'Criar Conta'}
            </Button>
          </form>
          {createError && <p className="mt-3 text-sm text-destructive">{createError}</p>}
          {createSuccess && <p className="mt-3 text-sm text-green-600">{createSuccess}</p>}
        </CardContent>
      </Card>

      {/* Lista contas júnior */}
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Contas Administrador Júnior</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingJunior ? (
            <p className="text-sm text-muted-foreground">Carregando...</p>
          ) : juniorAccounts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma conta júnior cadastrada.</p>
          ) : (
            <div className="space-y-2">
              {juniorAccounts.map(account => (
                <div
                  key={account.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg bg-secondary/30"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                      {(account.name || account.email || '?')[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{account.name || '(sem nome)'}</p>
                      <p className="text-xs text-muted-foreground">{account.email}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${account.isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-muted text-muted-foreground border-border'}`}>
                      {account.isActive ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteJunior(account.id, account.email)}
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

      {/* Convidar via plataforma */}
      <Card className="border border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Convidar Nova Conta
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            O usuário receberá um email de convite para criar sua própria senha via plataforma Base44.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleInvite} className="flex gap-3 items-end">
            <div className="flex-1">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="email@exemplo.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <Button type="submit" disabled={inviting} className="gap-2">
              <UserPlus className="w-4 h-4" />
              {inviting ? 'Enviando...' : 'Convidar'}
            </Button>
          </form>
          {inviteError && <p className="mt-3 text-sm text-destructive">{inviteError}</p>}
          {inviteSuccess && <p className="mt-3 text-sm text-green-600">{inviteSuccess}</p>}
        </CardContent>
      </Card>
    </div>
  );
}