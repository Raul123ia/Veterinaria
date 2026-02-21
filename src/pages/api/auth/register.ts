// API endpoint para registro de usuarios
import type { APIRoute } from 'astro';
import { Database } from '../../../lib/db';
import { Auth } from '../../../lib/auth';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const body = await request.json();
    const { email, password, nombre, rol, telefono } = body;

    // Validaciones
    if (!email || !password || !nombre) {
      return new Response(JSON.stringify({ 
        success: false, 
        message: 'Todos los campos son requeridos' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = Database.getUserByEmail(email);
    if (existingUser) {
      return new Response(JSON.stringify({ 
        success: false, 
        message: 'El email ya está registrado' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let newUser;

    // Crear usuario según tipo
    if (rol === 'cliente' || !rol) {
      if (!telefono) {
        return new Response(JSON.stringify({ 
          success: false, 
          message: 'El teléfono es requerido para clientes' 
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      const result = await Database.registerClient(
        { nombre, email, password },
        { nombre, telefono }
      );
      newUser = result.user;
    } else {
      // Registrar staff (si se permite)
      newUser = Database.createUser({
        email,
        password, // En producción: hashear
        nombre,
        rol: rol || 'cliente' // default seguro
      });
    }

    // Auto-login después del registro (solo si no hay sesión activa o se solicita explícitamente)
    // Si un admin está creando un usuario, no queremos loguearlo como el nuevo usuario
    const currentSession = cookies.get('auth_token');
    
    if (!currentSession) {
      const session = Auth.login(email, password);
      
      if (session) {
        cookies.set('auth_token', session.token, {
          path: '/',
          httpOnly: true,
          secure: import.meta.env.PROD,
          sameSite: 'lax',
          maxAge: 60 * 60 * 24
        });
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      user: newUser 
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'Error en el servidor' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
