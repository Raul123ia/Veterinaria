import type { APIRoute } from 'astro';
import { Database } from '../../../lib/db';

export const GET: APIRoute = ({ url }) => {
  const veterinarioId = url.searchParams.get('veterinarioId');
  const fecha = url.searchParams.get('fecha');
  const hora = url.searchParams.get('hora');

  if (!veterinarioId || !fecha || !hora) {
    return new Response(JSON.stringify({ available: false, message: 'Faltan parámetros' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
    });
  }

  const allCitas = Database.getAllCitas();
  const citaDate = new Date(`${fecha}T${hora}`);
  const oneHour = 60 * 60 * 1000;

  const conflicto = allCitas.some(cita => {
    if (cita.veterinarioId !== veterinarioId) return false;
    if (cita.estado === 'cancelada') return false;

    const existingDate = new Date(`${cita.fecha}T${cita.hora}`);
    const diff = Math.abs(citaDate.getTime() - existingDate.getTime());
    
    return diff < oneHour;
  });

  if (conflicto) {
    return new Response(JSON.stringify({ 
      available: false, 
      message: 'Horario no disponible (±1h)' 
    }), {
      status: 200, // OK, pero available: false
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response(JSON.stringify({ available: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
