import type { APIRoute } from 'astro';
import { Database } from '../../../../lib/db';

export const GET: APIRoute = ({ params }) => {
  const clienteId = params.id;
  
  if (!clienteId) {
    return new Response(JSON.stringify({ error: 'Cliente ID requerido' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const client = Database.getClientById(clienteId);
  
  if (!client) {
     return new Response(JSON.stringify({ error: 'Cliente no encontrado' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response(JSON.stringify(client), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
