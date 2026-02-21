// Sistema de base de datos usando SQLite
// Datos persistentes en el archivo 'veterinaria.db'

import type { User, Cita, Cliente, Mascota } from '../types';
import db from './sqlite';

// Clase adaptadora para mantener la compatibilidad con el código anterior
export class Database {
  
  // ============= USUARIOS =============
  
  static getAllUsers(): Omit<User, 'password'>[] {
    const rows = db.prepare('SELECT * FROM users').all() as any[];
    return rows.map(row => {
        const { password, ...user } = row;
        return user;
    });
  }

  static getUserById(id: string): Omit<User, 'password'> | null {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as any;
    if (!row) return null;
    const { password, ...user } = row;
    return user;
  }

  // Método interno que devuelve con password para chequear auth
  static _getUserWithPassword(email: string): User | null {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    return row || null;
  }

  static getUserByEmail(email: string): Omit<User, 'password'> | null {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if (!row) return null;
    const { password, ...user } = row;
    return user;
  }

  static createUser(user: Omit<User, 'id' | 'createdAt'>): Omit<User, 'password'> {
    const id = Date.now().toString();
    const createdAt = new Date().toISOString();
    
    try {
        const stmt = db.prepare(`
            INSERT INTO users (id, email, password, nombre, rol, clienteId, createdAt)
            VALUES (@id, @email, @password, @nombre, @rol, @clienteId, @createdAt)
        `);
        
        stmt.run({ ...user, id, createdAt, clienteId: user.clienteId || null });
        
        const { password, ...newUser } = { ...user, id, createdAt };
        return newUser;
    } catch (err: any) {
        console.error('Error creando usuario:', err);
        throw err;
    }
  }

  // ============= CLIENTES =============

  static getAllClients(): Cliente[] {
    return db.prepare('SELECT * FROM clients').all() as Cliente[];
  }

  static getClientById(id: string): Cliente | null {
    return db.prepare('SELECT * FROM clients WHERE id = ?').get(id) as Cliente || null;
  }

  static getClientByUserId(userId: string): Cliente | null {
    return db.prepare('SELECT * FROM clients WHERE userId = ?').get(userId) as Cliente || null;
  }

  static createClient(client: Omit<Cliente, 'id' | 'createdAt'>): Cliente {
    const id = Date.now().toString();
    const createdAt = new Date().toISOString();
    
    const stmt = db.prepare(`
        INSERT INTO clients (id, userId, nombre, email, telefono, createdAt)
        VALUES (@id, @userId, @nombre, @email, @telefono, @createdAt)
    `);
    
    const newClient = { 
        ...client, 
        id, 
        createdAt,
        userId: client.userId || null 
    };
    
    stmt.run(newClient);
    return newClient;
  }

  // ============= MASCOTAS =============

  static getAllMascotas(): Mascota[] {
    return db.prepare('SELECT * FROM pets').all() as Mascota[];
  }

  static getMascotasByCliente(clienteId: string): Mascota[] {
    return db.prepare('SELECT * FROM pets WHERE clienteId = ?').all(clienteId) as Mascota[];
  }

  static getMascotaById(id: string): Mascota | null {
    return db.prepare('SELECT * FROM pets WHERE id = ?').get(id) as Mascota || null;
  }

  static createMascota(mascota: Omit<Mascota, 'id'>): Mascota {
    const id = Date.now().toString();
    const stmt = db.prepare(`
        INSERT INTO pets (id, clienteId, nombre, tipo, raza, edad, peso, notas)
        VALUES (@id, @clienteId, @nombre, @tipo, @raza, @edad, @peso, @notas)
    `);

    const newMascota = { 
        ...mascota, 
        id, 
        raza: mascota.raza || null, 
        edad: mascota.edad || null,
        peso: mascota.peso || null,
        notas: mascota.notas || null
    };

    stmt.run(newMascota);
    return newMascota;
  }

  // ============= CITAS =============

  static getAllCitas(): Cita[] {
    return db.prepare('SELECT * FROM appointments ORDER BY fecha DESC, hora DESC').all() as Cita[];
  }

  static getCitaById(id: string): Cita | null {
    return db.prepare('SELECT * FROM appointments WHERE id = ?').get(id) as Cita || null;
  }

  static getCitasByUserId(userId: string, userRole: string): Cita[] {
    if (userRole === 'administrador' || userRole === 'recepcionista') {
      return this.getAllCitas();
    }
    
    if (userRole === 'cliente') {
      // Buscar clienteId vinculado al usuario
      const user = this.getUserById(userId);
      if (user && user.clienteId) {
        return db.prepare('SELECT * FROM appointments WHERE clienteId = ? ORDER BY fecha DESC').all(user.clienteId) as Cita[];
      }
      return [];
    }

    // Veterinarios
    return db.prepare('SELECT * FROM appointments WHERE veterinarioId = ? ORDER BY fecha DESC').all(userId) as Cita[];
  }

  static createCita(cita: Omit<Cita, 'id' | 'createdAt' | 'updatedAt'>): Cita {
    const id = Date.now().toString();
    const now = new Date().toISOString();
    
    // Preparar objeto compatible con sqlite (los campos opcionales pueden ser undefined, mejor null)
    const newCita = {
        id,
        ...cita,
        clienteEmail: cita.clienteEmail || null,
        clienteTelefono: cita.clienteTelefono || null,
        clienteId: cita.clienteId || null,
        mascotaId: cita.mascotaId || null,
        veterinarioId: cita.veterinarioId || null,
        veterinarioNombre: cita.veterinarioNombre || null,
        tipoMascota: cita.tipoMascota || null,
        nombreMascota: cita.nombreMascota || null,
        createdBy: cita.createdBy || null,
        createdAt: now,
        updatedAt: now
    };

    const keys = Object.keys(newCita);
    const columns = keys.join(', ');
    const placeholders = keys.map(k => '@' + k).join(', ');

    const stmt = db.prepare(`INSERT INTO appointments (${columns}) VALUES (${placeholders})`);
    
    stmt.run(newCita);
    return newCita as Cita;
  }

  static updateCita(id: string, updates: Partial<Cita>): Cita | null {
    const current = this.getCitaById(id);
    if (!current) return null;

    const updatedData = { ...current, ...updates, updatedAt: new Date().toISOString() };
    
    const keys = Object.keys(updates);
    if (keys.length === 0) return current;

    const setClause = keys.map(k => `${k} = @${k}`).join(', ');
    const stmt = db.prepare(`UPDATE appointments SET ${setClause}, updatedAt = @updatedAt WHERE id = @id`);

    stmt.run({ ...updates, id, updatedAt: updatedData.updatedAt });
    return updatedData;
  }

  static cancelCita(id: string): Cita | null {
    return this.updateCita(id, { estado: 'cancelada' });
  }

  // ============= LOGICA DE NEGOCIO =============

  static registerClient(
    userData: Omit<User, 'id' | 'createdAt' | 'rol' | 'clienteId'>,
    clientData: Omit<Cliente, 'id' | 'createdAt' | 'userId' | 'email'>
  ): { user: Omit<User, 'password'>, client: Cliente } {
    
    const clientId = Date.now().toString();
    const userId = (Date.now() + 1).toString();
    const now = new Date().toISOString();

    // Transaction para asegurar consistencia
    const createTransaction = db.transaction(() => {
        // 1. Crear Cliente
        const clientStmt = db.prepare(`
            INSERT INTO clients (id, userId, nombre, email, telefono, createdAt)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        clientStmt.run(clientId, userId, clientData.nombre, userData.email, clientData.telefono, now);

        // 2. Crear Usuario
        const userStmt = db.prepare(`
            INSERT INTO users (id, email, password, nombre, rol, clienteId, createdAt)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        userStmt.run(userId, userData.email, userData.password, userData.nombre, 'cliente', clientId, now);
    });

    createTransaction();

    return {
        user: { 
            id: userId, 
            email: userData.email, 
            nombre: userData.nombre, 
            rol: 'cliente', 
            clienteId: clientId, 
            createdAt: now 
        },
        client: {
            id: clientId,
            userId,
            nombre: clientData.nombre,
            email: userData.email,
            telefono: clientData.telefono,
            createdAt: now
        }
    };
  }
}
