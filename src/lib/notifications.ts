
import nodemailer from 'nodemailer';

// Servicio de notificaciones
// Configurado para Gmail con App Password

// Credenciales
// IMPORTANTE: Crear archivo .env en la raíz del proyecto con:
// GMAIL_USER=refacherojaja123@gmail.com
// GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx  <-- Tu contraseña de aplicación de Google

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: import.meta.env.GMAIL_USER || 'refacherojaja123@gmail.com',
    pass: import.meta.env.GMAIL_APP_PASSWORD
  },
  tls: {
    rejectUnauthorized: false // Permite certificados autofirmados (necesario en algunos entornos)
  }
});

interface NotificationResult {
  success: boolean;
  message: string;
}

export class NotificationService {
  
  static async sendEmailConfirmation(to: string, cita: any, origin: string = 'http://localhost:4321'): Promise<NotificationResult> {
    
    const password = import.meta.env.GMAIL_APP_PASSWORD;

    // Si no hay contraseña configurada, avisar en consola pero no fallar (simular envío)
    if (!password) {
        console.warn('⚠️ GMAIL_APP_PASSWORD no configurada en .env. El correo no se enviará realmente.');
        console.log(`[EMAIL SIMULADO] Para: ${to}`);
        return { success: false, message: 'Falta configuración de correo' };
    }

    const mailOptions = {
      from: `"Gorditos & Felices 🐾" <${import.meta.env.GMAIL_USER || 'refacherojaja123@gmail.com'}>`,
      to: to,
      subject: `Confirmación de Cita - ${cita.nombreMascota}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #4f46e5;">Hola ${cita.clienteNombre} 👋</h2>
          
          <p>Se ha agendado una nueva cita para darnos mucho amor 🐾.</p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 10px; margin: 20px 0;">
            <p><strong>🐾 Mascota:</strong> ${cita.nombreMascota} (${cita.tipoMascota})</p>
            <p><strong>📅 Fecha:</strong> ${cita.fecha}</p>
            <p><strong>⏰ Hora:</strong> ${cita.hora}</p>
            <p><strong>👨‍⚕️ Veterinario:</strong> ${cita.veterinarioNombre || 'Por asignar'}</p>
            <p><strong>📝 Motivo:</strong> ${cita.motivo}</p>
          </div>
          
          <p>Por favor confirma tu asistencia haciendo clic en el siguiente botón:</p>
          
          <a href="${origin}/citas/confirmada?id=${cita.id}" style="display: inline-block; background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 50px; font-weight: bold;">✅ Confirmar Asistencia</a>
          
          <p style="font-size: 12px; color: #9ca3af; margin-top: 30px;">Si no agendaste esta cita, ignora este correo.</p>
        </div>
      `
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('✅ Correo enviado: %s', info.messageId);
      return { success: true, message: 'Correo enviado exitosamente' };
    } catch (error) {
      console.error('❌ Error enviando correo:', error);
      return { success: false, message: 'Error enviando correo' };
    }
  }

  static async sendWhatsAppConfirmation(phone: string, cita: any, origin: string = 'http://localhost:4321'): Promise<NotificationResult> {
    // Formatear mensaje para API de WhatsApp (ej. Twilio o Meta)
    const message = `hola *${cita.clienteNombre}*! 🐾\nSe ha agendado una cita para *${cita.nombreMascota}* el día ${cita.fecha} a las ${cita.hora}.\n\nPor favor confirma aquí: http://localhost:4321/citas/${cita.id}/confirm`;
    
    console.log(`[WHATSAPP SIMULADO] Enviando mensaje a: ${phone}`);
    console.log(`[WHATSAPP BODY] ${message}`);
    
    // Simular retardo
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return { success: true, message: 'WhatsApp enviado (simulado)' };
  }
}
