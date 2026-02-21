// Sistema de autenticación simple
// En producción, usar JWT, bcrypt, etc.

import type { User, AuthSession } from '../types';
import { Database } from './db';

// Usar globalThis para persistir sesiones
const globalForAuth = globalThis as unknown as {
  authSessions: Map<string, AuthSession> | undefined;
};

if (!globalForAuth.authSessions) {
  globalForAuth.authSessions = new Map<string, AuthSession>();
}

const SESSIONS = globalForAuth.authSessions;

export class Auth {
  // Generar token simple (en producción usar JWT)
  static generateToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  // Login
  static login(email: string, password: string): AuthSession | null {
    // Usar método interno para obtener usuario con password
    const user = Database._getUserWithPassword(email);
    
    // Comparación simple de texto plano (TODO: usar bcrypt)
    if (!user || user.password !== password) {
      return null;
    }
    
    const { password: _, ...userWithoutPassword } = user;
    const token = this.generateToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 horas

    const session: AuthSession = {
      user: userWithoutPassword,
      token,
      expiresAt
    };

    SESSIONS.set(token, session);
    return session;
  }

  // Verificar token
  static verifyToken(token: string): AuthSession | null {
    const session = SESSIONS.get(token);
    
    if (!session) return null;
    
    // Verificar si expiró
    if (new Date(session.expiresAt) < new Date()) {
      SESSIONS.delete(token);
      return null;
    }

    return session;
  }

  // Logout
  static logout(token: string): boolean {
    return SESSIONS.delete(token);
  }

  // Obtener usuario desde cookies
  static getUserFromCookies(cookies: any): Omit<User, 'password'> | null {
    const token = cookies.get('auth_token')?.value;
    if (!token) return null;

    const session = this.verifyToken(token);
    return session?.user || null;
  }

  // Verificar permisos
  static hasPermission(userRole: string, requiredRoles: string[]): boolean {
    return requiredRoles.includes(userRole);
  }

  // Verificar si es admin
  static isAdmin(userRole: string): boolean {
    return userRole === 'administrador';
  }

  // Verificar si puede gestionar citas
  static canManageCitas(userRole: string): boolean {
    return ['administrador', 'recepcionista', 'veterinario'].includes(userRole);
  }

  // Verificar si puede ver todas las citas
  static canViewAllCitas(userRole: string): boolean {
    return ['administrador', 'recepcionista'].includes(userRole);
  }

  // Verificar si puede gestionar usuarios
  static canManageUsers(userRole: string): boolean {
    return userRole === 'administrador';
  }
}

// Helper para proteger páginas
export function requireAuth(cookies: any, redirectTo: string = '/login') {
  const user = Auth.getUserFromCookies(cookies);
  if (!user) {
    return { redirect: redirectTo, user: null };
  }
  return { redirect: null, user };
}

// Helper para proteger por rol
export function requireRole(cookies: any, allowedRoles: string[], redirectTo: string = '/dashboard') {
  const { user, redirect } = requireAuth(cookies);
  
  if (redirect) return { redirect: '/login', user: null };
  
  if (!Auth.hasPermission(user!.rol, allowedRoles)) {
    return { redirect: redirectTo, user: null };
  }
  
  return { redirect: null, user };
}
