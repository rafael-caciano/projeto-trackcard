import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Verificar se já existe snapshot para hoje (evitar duplicatas)
    const existing = await base44.asServiceRole.entities.GoalSnapshot.filter({ date: todayStr });
    if (existing.length > 0) {
      return Response.json({ message: 'Snapshot já existe para hoje', date: todayStr, count: existing.length });
    }

    // Buscar metas ativas de hoje
    const goals = await base44.asServiceRole.entities.HourlyGoal.filter({ startDate: todayStr });

    if (goals.length === 0) {
      return Response.json({ message: 'Nenhuma meta encontrada para hoje', date: todayStr });
    }

    // Criar snapshots
    const snapshots = goals.map(g => ({
      storeId: g.storeId,
      storeName: g.storeName,
      hour: g.hour,
      quantity: g.quantity,
      date: todayStr
    }));

    await base44.asServiceRole.entities.GoalSnapshot.bulkCreate(snapshots);

    // Limpar snapshots com mais de 30 dias
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;

    const old = await base44.asServiceRole.entities.GoalSnapshot.list();
    const toDelete = old.filter(s => s.date < cutoffStr);
    if (toDelete.length > 0) {
      await Promise.all(toDelete.map(s => base44.asServiceRole.entities.GoalSnapshot.delete(s.id)));
    }

    return Response.json({ message: 'Snapshot criado com sucesso', date: todayStr, count: snapshots.length, deletedOld: toDelete.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});