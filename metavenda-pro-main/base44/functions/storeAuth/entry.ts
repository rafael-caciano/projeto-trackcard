import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password } = body;

    if (!email || !password) {
      return Response.json({ error: 'Email e senha são obrigatórios' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    // Usar asServiceRole para buscar lojas sem restrição de RLS
    const stores = await base44.asServiceRole.entities.Store.list();
    const store = stores.find(s => s.email === email && s.password === password && s.isActive);

    if (!store) {
      return Response.json({ error: 'Email ou senha incorretos, ou loja inativa' }, { status: 401 });
    }

    return Response.json({
      success: true,
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        role: 'store'
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});