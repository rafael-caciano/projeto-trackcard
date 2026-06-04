import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { storeId } = body;

    if (!storeId) {
      return Response.json({ error: 'storeId é obrigatório' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    const [allStores, goals, sales] = await Promise.all([
      base44.asServiceRole.entities.Store.list(),
      base44.asServiceRole.entities.HourlyGoal.list(),
      base44.asServiceRole.entities.Sale.list(),
    ]);

    const store = allStores.find(s => s.id === storeId);
    if (!store) {
      return Response.json({ error: 'Loja não encontrada' }, { status: 404 });
    }

    const storeGoals = goals.filter(g => g.storeId === storeId);
    const storeSales = sales.filter(s => s.storeId === storeId);

    return Response.json({ store, goals: storeGoals, sales: storeSales });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});