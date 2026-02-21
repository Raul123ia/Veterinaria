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

  const mascotas = Database.getMascotasByCliente(clienteId);
  
  return new Response(JSON.stringify({
    success: true,
    data: mascotas
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
