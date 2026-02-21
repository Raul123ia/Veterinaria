
import Database from 'better-sqlite3';

const db = new Database('veterinaria.db');

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Crear tablas si no existen
// Users
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    nombre TEXT NOT NULL,
    rol TEXT NOT NULL,
    clienteId TEXT,
    createdAt TEXT
  )
`);

// Clients
db.exec(`
  CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY,
    userId TEXT,
    nombre TEXT NOT NULL,
    email TEXT,
    telefono TEXT,
    createdAt TEXT
  )
`);

// Mascotas
db.exec(`
  CREATE TABLE IF NOT EXISTS pets (
    id TEXT PRIMARY KEY,
    clienteId TEXT NOT NULL,
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL,
    raza TEXT,
    edad INTEGER,
    peso REAL,
    notas TEXT,
    FOREIGN KEY(clienteId) REFERENCES clients(id)
  )
`);

// Citas
db.exec(`
  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    clienteNombre TEXT NOT NULL,
    clienteEmail TEXT,
    clienteTelefono TEXT,
    clienteId TEXT,
    mascotaId TEXT,
    veterinarioId TEXT,
    veterinarioNombre TEXT,
    tipoMascota TEXT,
    nombreMascota TEXT,
    motivo TEXT NOT NULL,
    fecha TEXT NOT NULL,
    hora TEXT NOT NULL,
    estado TEXT NOT NULL,
    origen TEXT NOT NULL,
    createdBy TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )
`);

// Insertar usuario admin si no existe
const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@gorditosyfelices.com');

if (!adminExists) {
  console.log('Creando usuario administrador por defecto...');
  const stmt = db.prepare(`
    INSERT INTO users (id, email, password, nombre, rol, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    '1', 
    'admin@gorditosyfelices.com', 
    'admin123', // En producción usar hash
    'Administrador Principal', 
    'administrador', 
    new Date().toISOString()
  );
}

export default db;
