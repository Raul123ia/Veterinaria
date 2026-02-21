
import type { APIRoute } from 'astro';
import { Database } from '../../../lib/db';

export const GET: APIRoute = ({ url, redirect }) => {
  const id = url.searchParams.get('id');
  
  if (!id) {
    return new Response('ID requerido', { status: 400 });
  }

  const cita = Database.getCitaById(id);
  
  if (!cita) {
    return new Response('Cita no encontrada', { status: 404 });
  }

  // Confirmar cita
  Database.updateCita(id, { estado: 'confirmada' });

  // Redirigir a una página de éxito (o home con mensaje)
  return redirect('/citas/confirmada?id=' + id);
};
