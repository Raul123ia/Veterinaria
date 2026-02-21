// API endpoint para gestión individual de citas
import type { APIRoute } from 'astro';
import { Database } from '../../../lib/db';
import { Auth } from '../../../lib/auth';

// GET - Obtener una cita específica
export const GET: APIRoute = async ({ params, cookies }) => {
  const user = Auth.getUserFromCookies(cookies);

  if (!user) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'No autenticado' 
    }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const cita = Database.getCitaById(params.id!);

  if (!cita) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'Cita no encontrada' 
    }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Verificar permisos
  if (user.rol === 'veterinario' && cita.veterinarioId !== user.id) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'No tienes permiso para ver esta cita' 
    }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response(JSON.stringify({ 
    success: true, 
    cita 
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};

// PUT - Actualizar cita
export const PUT: APIRoute = async ({ params, request, cookies }) => {
  const user = Auth.getUserFromCookies(cookies);

  if (!user) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'No autenticado' 
    }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!Auth.canManageCitas(user.rol)) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'No tienes permisos para actualizar citas' 
    }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const body = await request.json();
    const updatedCita = Database.updateCita(params.id!, body);

    if (!updatedCita) {
      return new Response(JSON.stringify({ 
        success: false, 
        message: 'Cita no encontrada' 
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      cita: updatedCita 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'Error al actualizar cita' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

// DELETE - Cancelar/Eliminar cita
export const DELETE: APIRoute = async ({ params, cookies, url }) => {
  const user = Auth.getUserFromCookies(cookies);

  if (!user) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'No autenticado' 
    }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!Auth.canManageCitas(user.rol)) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'No tienes permisos para cancelar citas' 
    }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Si viene el parámetro cancel=true, solo cancelar (no eliminar)
  const shouldCancel = url.searchParams.get('cancel') === 'true';

  let result;
  if (shouldCancel) {
    result = Database.cancelCita(params.id!);
  } else {
    // Solo admins pueden eliminar completamente
    if (!Auth.isAdmin(user.rol)) {
      return new Response(JSON.stringify({ 
        success: false, 
        message: 'Solo administradores pueden eliminar citas' 
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    result = Database.deleteCita(params.id!);
  }

  if (!result) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'Cita no encontrada' 
    }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response(JSON.stringify({ 
    success: true, 
    message: shouldCancel ? 'Cita cancelada' : 'Cita eliminada' 
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};
