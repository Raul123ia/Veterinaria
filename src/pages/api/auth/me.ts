// API endpoint para obtener usuario actual
import type { APIRoute } from 'astro';
import { Auth } from '../../../lib/auth';

export const GET: APIRoute = async ({ cookies }) => {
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

  return new Response(JSON.stringify({ 
    success: true, 
    user 
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};
