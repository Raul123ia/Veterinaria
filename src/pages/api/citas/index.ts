// API endpoint para gestión de citas
import type { APIRoute } from 'astro';
import { Database } from '../../../lib/db';
import { Auth } from '../../../lib/auth';
import { NotificationService } from '../../../lib/notifications';

// GET - Obtener todas las citas (según permisos del usuario)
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

  const citas = Database.getCitasByUserId(user.id, user.rol);

  return new Response(JSON.stringify({ 
    success: true, 
    citas 
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};

// POST - Crear nueva cita
export const POST: APIRoute = async ({ request, cookies }) => {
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

  if (!Auth.canManageCitas(user.rol) && user.rol !== 'cliente') {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'No tienes permisos para crear citas' 
    }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const body = await request.json();
    let { 
      clienteNombre, 
      clienteEmail, 
      clienteTelefono,
      tipoMascota, 
      nombreMascota,
      motivo, 
      fecha, 
      hora,
      veterinarioId,
      veterinarioNombre,
      clienteId,   // New
      mascotaId,   // New
      origen       // New
    } = body;
    
    // Obtener preferencias de notificación (pueden venir 'on' o true)
    const notifyEmail = body.notifyEmail === 'on' || body.notifyEmail === true;
    const notifyWhatsapp = body.notifyWhatsapp === 'on' || body.notifyWhatsapp === true;

    // Logica para clientes: Rellenar datos desde DB si se pasan IDs
    if (user.rol === 'cliente') {
        if (!clienteId) clienteId = user.clienteId;
        
        // Si hay mascotaId, buscar sus datos
        if (mascotaId) {
            const mascota = Database.getMascotaById(mascotaId);
            if (mascota) {
                tipoMascota = mascota.tipo;
                nombreMascota = mascota.nombre;
            }
        }
        
        // Si hay clienteId, buscar sus datos (si faltan)
        if (clienteId) {
            const cliente = Database.getClientById(clienteId);
            if (cliente) {
                clienteNombre = cliente.nombre;
                clienteEmail = cliente.email;
                clienteTelefono = cliente.telefono;
            }
        }
        
        // Clientes crean citas "pendientes" por defecto y desde web
        origen = 'web';
    }

    // Validaciones
    if (!clienteNombre || !tipoMascota || !nombreMascota || !motivo || !fecha || !hora) {
      return new Response(JSON.stringify({ 
        success: false, 
        message: 'Faltan campos requeridos' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Cooldown: Verificar disponibilidad del veterinario
    // Solo si hay veterinario asignado
    if (veterinarioId) {
      const allCitas = Database.getAllCitas();
      const citaDate = new Date(`${fecha}T${hora}`);
      const oneHour = 60 * 60 * 1000;

      const conflicto = allCitas.some(cita => {
        if (cita.veterinarioId !== veterinarioId) return false;
        if (cita.estado === 'cancelada') return false;

        const existingDate = new Date(`${cita.fecha}T${cita.hora}`);
        
        // Calcular diferencia en milisegundos
        const diff = Math.abs(citaDate.getTime() - existingDate.getTime());
        
        // Si la diferencia es menor a una hora, hay empalme
        return diff < oneHour;
      });

      if (conflicto) {
        return new Response(JSON.stringify({ 
          success: false, 
          message: 'El veterinario ya tiene una cita agendada en ese horario (±1 hora). Por favor elige otro horario.' 
        }), {
          status: 409, // Conflict
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    const newCita = Database.createCita({
      clienteId,
      mascotaId,
      clienteNombre,
      clienteEmail,
      clienteTelefono,
      tipoMascota,
      nombreMascota,
      motivo,
      fecha,
      hora,
      veterinarioId,
      veterinarioNombre,
      estado: user.rol === 'cliente' ? 'pendiente' : 'confirmada', // Clientes pendientes
      origen: origen as any || 'web',
      createdBy: user.id
    });

    // Obtener origen dinámicamente
    const origin = new URL(request.url).origin;

    // Enviar notificaciones
    // Se solicitan explícitamente O es un cliente autocreando su cita (siempre notificar)
    if (notifyEmail || user.rol === 'cliente') {
        if (clienteEmail) {
            // No await para no bloquear la respuesta
            NotificationService.sendEmailConfirmation(clienteEmail, newCita, origin).catch(console.error);
        }
    }

    if (notifyWhatsapp) {
        if (clienteTelefono) {
            NotificationService.sendWhatsAppConfirmation(clienteTelefono, newCita, origin).catch(console.error);
        }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      cita: newCita 
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'Error al crear cita' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
