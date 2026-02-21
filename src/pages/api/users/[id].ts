// API endpoint para gestión individual de usuarios
import type { APIRoute } from 'astro';
import { Database } from '../../../lib/db';
import { Auth } from '../../../lib/auth';

export const DELETE: APIRoute = async ({ params, cookies }) => {
  const user = Auth.getUserFromCookies(cookies);

  // Solo admins
  if (!user || user.rol !== 'administrador') {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'No autorizado' 
    }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const userIdToDelete = params.id;

  // No auto-eliminarse
  if (userIdToDelete === user.id) {
    return new Response(JSON.stringify({ 
        success: false, 
        message: 'No puedes eliminar tu propia cuenta' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
  }

  const result = Database.deleteUser(userIdToDelete!);

  if (!result) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'Usuario no encontrado' 
    }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response(JSON.stringify({ 
    success: true, 
    message: 'Usuario eliminado' 
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  const user = Auth.getUserFromCookies(cookies);

  if (!user || user.rol !== 'administrador') {
      return new Response(JSON.stringify({ message: 'No autorizado' }), { status: 403 });
  }

  try {
      const body = await request.json();
      const result = Database.updateUser(params.id!, body);
      
      if (!result) return new Response(JSON.stringify({ message: 'Usuario no encontrado' }), { status: 404 });
      
      return new Response(JSON.stringify({ success: true, user: result }));
  } catch (err) {
      return new Response(JSON.stringify({ message: 'Error' }), { status: 500 });
  }
}
