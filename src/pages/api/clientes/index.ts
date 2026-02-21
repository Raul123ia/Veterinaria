import type { APIRoute } from 'astro';
import { Database } from '../../../lib/db';

export const GET: APIRoute = async ({ request }) => {
  const clientes = Database.getAllClients();
  return new Response(JSON.stringify(clientes), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { nombre, email, telefono } = body;

    if (!nombre || !email) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Nombre y Email son requeridos'
      }), { status: 400 });
    }

    const newClient = Database.createClient({
      nombre,
      email,
      telefono: telefono || ''
    });

    return new Response(JSON.stringify({
      success: true,
      message: 'Cliente creado exitosamente',
      data: newClient
    }), { status: 201 });

  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      message: 'Error al crear cliente'
    }), { status: 500 });
  }
}
