// API endpoint para login
import type { APIRoute } from 'astro';
import { Auth } from '../../../lib/auth';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return new Response(JSON.stringify({ 
        success: false, 
        message: 'Email y contraseña son requeridos' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const session = Auth.login(email, password);

    if (!session) {
      return new Response(JSON.stringify({ 
        success: false, 
        message: 'Credenciales inválidas' 
      }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Establecer cookie
    cookies.set('auth_token', session.token, {
      path: '/',
      httpOnly: true,
      secure: import.meta.env.PROD,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 // 24 horas
    });

    return new Response(JSON.stringify({ 
      success: true, 
      user: session.user 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'Error en el servidor' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
