import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const adminToken = body.adminToken;

    if (!adminToken) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Decodificar e validar o token
    let decoded;
    try {
      decoded = atob(adminToken);
    } catch {
      return Response.json({ error: 'Invalid token' }, { status: 401 });
    }

    const parts = decoded.split(':');
    if (parts.length < 3) {
      return Response.json({ error: 'Invalid token format' }, { status: 401 });
    }

    // Token junior: "junior:accountId:expiresAt"
    // Token master: "email:expiresAt:pin" (email pode ter @, mas não muda a posição relativa)
    let expiresAt;
    if (parts[0] === 'junior') {
      // junior:accountId:expiresAt → expiresAt é o último
      expiresAt = parseInt(parts[parts.length - 1]);
    } else {
      // master: email:expiresAt:pin → expiresAt é o penúltimo
      expiresAt = parseInt(parts[parts.length - 2]);
    }

    if (!expiresAt || Date.now() > expiresAt) {
      return Response.json({ error: 'Token expired' }, { status: 401 });
    }

    // Usar asServiceRole para contornar RLS (funciona sem sessão de usuário ativa)
    const base44 = createClientFromRequest(req);

    const [stores, goals, sales, goalSnapshots] = await Promise.all([
      base44.asServiceRole.entities.Store.list(),
      base44.asServiceRole.entities.HourlyGoal.list(),
      base44.asServiceRole.entities.Sale.list(),
      base44.asServiceRole.entities.GoalSnapshot.list(),
    ]);

    return Response.json({ stores, goals, sales, goalSnapshots });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});