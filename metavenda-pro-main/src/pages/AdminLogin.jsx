import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Eye, EyeOff, ChevronDown } from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('master'); // 'master' | 'junior'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const expiresAt = localStorage.getItem('adminTokenExpires');
    if (token && expiresAt && Date.now() < parseInt(expiresAt)) {
      navigate('/admin');
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'master') {
        const response = await base44.functions.invoke('adminAuth', { email, password, pin });
        const data = response.data;
        if (data.success) {
          localStorage.setItem('adminToken', data.token);
          localStorage.setItem('adminTokenExpires', String(data.expiresAt));
          localStorage.setItem('adminMaster', 'true');
          navigate('/admin');
        } else {
          setError(data.error || 'Credenciais inválidas');
        }
      } else {
        const response = await base44.functions.invoke('adminJuniorAuth', { email, password });
        const data = response.data;
        if (data.success) {
          localStorage.setItem('adminToken', data.token);
          localStorage.setItem('adminTokenExpires', String(data.expiresAt));
          localStorage.removeItem('adminMaster');
          navigate('/admin');
        } else {
          setError(data.error || 'Credenciais inválidas');
        }
      }
    } catch (err) {
      setError('Credenciais inválidas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md border border-border">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-primary rounded-lg">
              <Lock className="w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-center text-2xl">CartãoTrack Admin</CardTitle>
          <p className="text-center text-sm text-muted-foreground mt-1">
            {mode === 'master' ? 'Acesso restrito — autenticação em 3 fatores' : 'Acesso administrador júnior'}
          </p>
        </CardHeader>

        <CardContent>
          {/* Seletor de modo */}
          <div className="flex rounded-lg border border-border overflow-hidden mb-5">
            <button
              type="button"
              onClick={() => { setMode('master'); setError(''); }}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'master' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-secondary'}`}
            >
              Admin Master
            </button>
            <button
              type="button"
              onClick={() => { setMode('junior'); setError(''); }}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === 'junior' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-secondary'}`}
            >
              Perfil Gestor
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="admin@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
                autoComplete="email"
              />
            </div>

            <div>
              <Label>Senha</Label>
              <div className="relative mt-1">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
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

            {mode === 'master' && (
              <div>
                <Label>PIN de segurança</Label>
                <Input
                  type="password"
                  placeholder="••••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  required={mode === 'master'}
                  className="mt-1"
                  maxLength={10}
                  autoComplete="off"
                />
              </div>
            )}

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Verificando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}