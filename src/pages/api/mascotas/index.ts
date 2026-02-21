import type { APIRoute } from 'astro';
import { Database } from '../../../lib/db';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { clienteId, nombre, tipo, raza, edad, peso } = body;

    if (!clienteId || !nombre || !tipo) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Cliente, nombre y tipo son requeridos'
      }), { status: 400 });
    }

    const newMascota = Database.createMascota({
      clienteId,
      nombre,
      tipo,
      raza: raza || '',
      edad: edad ? parseInt(edad) : undefined,
      peso: peso ? parseFloat(peso) : undefined
    });

    return new Response(JSON.stringify({
      success: true,
      message: 'Mascota agregada exitosamente',
      data: newMascota
    }), { status: 201 });

  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      message: 'Error al agregar mascota'
    }), { status: 500 });
  }
}
