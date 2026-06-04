import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const { email, password, pin } = await req.json();

    const expectedEmail = Deno.env.get("ADMIN_EMAIL");
    const expectedPassword = Deno.env.get("ADMIN_PASSWORD");
    const expectedPin = Deno.env.get("ADMIN_PIN");

    if (
      email !== expectedEmail ||
      password !== expectedPassword ||
      pin !== expectedPin
    ) {
      return Response.json({ success: false, error: "Credenciais inválidas" }, { status: 401 });
    }

    // Gera um token simples com timestamp (válido por 8 horas)
    const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
    const token = btoa(`${expectedEmail}:${expiresAt}:${expectedPin}`);

    return Response.json({ success: true, token, expiresAt });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});