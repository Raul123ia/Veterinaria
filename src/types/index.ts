// Tipos para el sistema de gestión de citas

export type UserRole = 'administrador' | 'veterinario' | 'recepcionista' | 'cliente';

export interface User {
  id: string;
  email: string;
  password: string; // En producción usar hash
  nombre: string;
  rol: UserRole;
  clienteId?: string; // Para vincular usuario con cliente
  createdAt: string;
}

export type TipoMascota = 'perro' | 'gato' | 'ave' | 'roedor' | 'reptil' | 'otro';

export type EstadoCita = 'pendiente' | 'confirmada' | 'en-curso' | 'completada' | 'cancelada';

export type CitaOrigen = 'web' | 'presencial' | 'telefono';

export interface Cliente {
  id: string;
  userId?: string; // Vinculo inverso opcional
  nombre: string;
  email: string;
  telefono: string;
  createdAt: string;
}

export interface Mascota {
  id: string;
  clienteId: string;
  nombre: string;
  tipo: TipoMascota;
  raza?: string;
  edad?: number;
  peso?: number;
  notas?: string;
}

export interface Cita {
  id: string;
  // Campos legacy (mantener por compatibilidad o migrar)
  clienteNombre: string;
  clienteEmail?: string;
  clienteTelefono?: string;
  
  // Relaciones
  clienteId?: string;
  mascotaId?: string;

  tipoMascota: TipoMascota;
  nombreMascota: string;
  motivo: string;
  fecha: string; // ISO date
  hora: string; // formato HH:mm
  veterinarioId?: string;
  veterinarioNombre?: string;
  estado: EstadoCita;
  origen?: CitaOrigen;
  
  // SOAP / Notas medicas
  notas?: string; 
  diagnostico?: string;
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  user: Omit<User, 'password'>;
  token: string;
  expiresAt: string;
}

export interface DashboardStats {
  totalCitas: number;
  citasPendientes: number;
  citasHoy: number;
  citasSemana: number;
}
