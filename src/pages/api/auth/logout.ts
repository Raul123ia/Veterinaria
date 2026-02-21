// API endpoint para logout
import type { APIRoute } from 'astro';
import { Auth } from '../../../lib/auth';

export const POST: APIRoute = async ({ cookies }) => {
  const token = cookies.get('auth_token')?.value;
  
  if (token) {
    Auth.logout(token);
  }

  // Eliminar cookie
  cookies.delete('auth_token', {
    path: '/'
  });

  return new Response(JSON.stringify({ 
    success: true, 
    message: 'Sesión cerrada' 
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};
