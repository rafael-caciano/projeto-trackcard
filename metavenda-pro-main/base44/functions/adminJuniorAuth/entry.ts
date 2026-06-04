import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email, password } = await req.json();

    if (!email || !password) {
      return Response.json({ success: false, error: 'Email e senha são obrigatórios' }, { status: 400 });
    }

    // Buscar conta admin júnior pelo email (listar tudo via service role e filtrar)
    const allAccounts = await base44.asServiceRole.entities.AdminAccount.list();
    const accounts = allAccounts.filter(a => a.email === email);

    if (!accounts || accounts.length === 0) {
      return Response.json({ success: false, error: 'Credenciais inválidas' }, { status: 401 });
    }

    const account = accounts[0];

    if (!account.isActive) {
      return Response.json({ success: false, error: 'Conta desativada' }, { status: 401 });
    }

    if (account.password !== password) {
      return Response.json({ success: false, error: 'Credenciais inválidas' }, { status: 401 });
    }

    // Gerar token válido por 8 horas
    const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
    const token = btoa(`junior:${account.id}:${expiresAt}`);

    return Response.json({ success: true, token, expiresAt, name: account.name || account.email });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});