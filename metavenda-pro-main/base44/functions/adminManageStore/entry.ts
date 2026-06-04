import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { adminToken, action, storeId, storeData } = body;

    if (!adminToken) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let decoded;
    try {
      decoded = atob(adminToken);
    } catch {
      return Response.json({ error: 'Invalid token' }, { status: 401 });
    }

    const parts = decoded.split(':');
    let expiresAt;
    if (parts[0] === 'junior') {
      expiresAt = parseInt(parts[parts.length - 1]);
    } else {
      expiresAt = parseInt(parts[parts.length - 2]);
    }
    if (!expiresAt || Date.now() > expiresAt) {
      return Response.json({ error: 'Token expired' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);

    if (action === 'create') {
      const store = await base44.asServiceRole.entities.Store.create(storeData);
      return Response.json({ store });
    }

    if (action === 'delete') {
      await base44.asServiceRole.entities.Store.delete(storeId);
      return Response.json({ success: true });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});