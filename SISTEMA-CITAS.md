# 🐾 Gorditos & Felices - Sistema de Gestión de Citas Veterinarias

Sistema completo de gestión de citas para clínica veterinaria con autenticación, roles y dashboards personalizados.

## 🚀 Características

### ✅ Sistema de Autenticación
- Login y registro de usuarios
- Sesiones con cookies
- Protección de rutas por roles

### 👥 Tres Roles de Usuario

1. **👑 Administrador**
   - Acceso completo al sistema
   - Ver todas las citas
   - Gestionar veterinarios y usuarios
   - Cancelar y eliminar citas

2. **⚕️ Veterinario**
   - Ver solo sus citas asignadas
   - Actualizar estado de citas
   - Agregar notas a consultas

3. **📋 Recepcionista**
   - Ver todas las citas
   - Crear nuevas citas
   - Asignar veterinarios
   - Cancelar citas

### 📅 Gestión de Citas

- **Crear citas** con:
  - Nombre del cliente
  - Tipo de mascota (perro, gato, ave, roedor, reptil, otro)
  - Nombre de la mascota
  - Motivo de consulta
  - Fecha y hora
  - Asignación de veterinario (opcional)

- **Estados de citas**:
  - Pendiente
  - Confirmada
  - En curso
  - Completada
  - Cancelada

- **Funciones**:
  - Ver listado completo
  - Filtrar por estado
  - Buscar por cliente/mascota/motivo
  - Ver detalles individuales
  - Actualizar información
  - Cancelar citas

### 📊 Dashboard Personalizado

- Estadísticas en tiempo real
- Próximas citas
- Acciones rápidas
- Interfaz diferenciada por rol

## 🔐 Usuarios de Prueba

### Administrador
- **Email:** admin@gorditosyfelices.com
- **Password:** admin123
- **Permisos:** Acceso total

### Veterinario
- **Email:** vet@gorditosyfelices.com
- **Password:** vet123
- **Permisos:** Ver sus citas asignadas

### Recepcionista
- **Email:** recepcion@gorditosyfelices.com
- **Password:** recep123
- **Permisos:** Gestión de citas

## 🛠️ Tecnologías

- **Framework:** Astro
- **Estilos:** Tailwind CSS
- **Tipos:** TypeScript
- **Base de datos:** Sistema en memoria (para desarrollo)

## 📂 Estructura del Proyecto

```
src/
├── components/
│   ├── dashboard/
│   │   ├── CitaCard.astro      # Tarjeta de cita
│   │   └── StatCard.astro      # Tarjeta de estadística
│   ├── Button.astro            # Botón reutilizable
│   ├── Card.astro              # Card genérica
│   └── Section.astro           # Sección reutilizable
├── layouts/
│   └── DashboardLayout.astro   # Layout del dashboard
├── lib/
│   ├── auth.ts                 # Sistema de autenticación
│   └── db.ts                   # Base de datos en memoria
├── pages/
│   ├── api/
│   │   ├── auth/              # Endpoints de autenticación
│   │   │   ├── login.ts
│   │   │   ├── logout.ts
│   │   │   ├── register.ts
│   │   │   └── me.ts
│   │   └── citas/             # Endpoints de citas
│   │       ├── index.ts
│   │       └── [id].ts
│   ├── dashboard/
│   │   ├── index.astro        # Dashboard principal
│   │   ├── citas/
│   │   │   ├── index.astro    # Lista de citas
│   │   │   ├── nueva.astro    # Crear cita
│   │   │   └── [id].astro     # Detalle de cita
│   │   ├── veterinarios.astro # Gestión veterinarios (admin)
│   │   └── usuarios.astro     # Gestión usuarios (admin)
│   ├── login.astro            # Página de login
│   ├── register.astro         # Página de registro
│   └── index.astro            # Landing page
└── types/
    └── index.ts               # Tipos TypeScript
```

## 🎨 Características de Diseño

- **Estética "Gordita":** Bordes redondeados, colores pasteles, sombras suaves
- **Responsive:** Diseño adaptable a móviles y desktop
- **Fuentes:** Nunito, Quicksand, Varela Round (Google Fonts)
- **Iconos:** Emojis para una experiencia amigable
- **Colores:** Paleta pastel vibrante (rosa, azul, naranja, crema)

## 🚀 Cómo Usar

1. **Acceder al sistema:**
   - Ve a `/login` o haz clic en "Ingresar" en la landing page
   - Usa una de las credenciales de prueba

2. **Crear una cita:**
   - Desde el dashboard, haz clic en "Nueva Cita"
   - Completa todos los datos requeridos
   - Opcionalmente asigna un veterinario
   - Haz clic en "Agendar Cita"

3. **Gestionar citas:**
   - Ve a "Citas" en el menú
   - Usa los filtros para buscar citas específicas
   - Haz clic en una cita para ver detalles
   - Actualiza el estado o cancela según necesites

4. **Administración (solo admin):**
   - Accede a "Veterinarios" para ver estadísticas
   - Accede a "Usuarios" para ver todos los usuarios registrados

## 📝 Notas Técnicas

### Base de Datos

El sistema actual usa almacenamiento **en memoria** para desarrollo. Los datos se resetean cuando se reinicia el servidor.

Para **producción**, deberías:
- Implementar una base de datos real (PostgreSQL, MySQL, MongoDB)
- Usar bcrypt para hashear contraseñas
- Implementar JWT para tokens
- Agregar validaciones adicionales

### Seguridad

Este es un sistema de **demostración**. Para producción necesitas:
- Hashear contraseñas con bcrypt
- Usar JWT o sesiones seguras
- HTTPS obligatorio
- Rate limiting
- Validación de datos más robusta
- CSRF protection

## 🎯 Próximas Mejoras

- [ ] Base de datos persistente
- [ ] Envío de emails de confirmación
- [ ] Recordatorios automáticos
- [ ] Historial médico de mascotas
- [ ] Sistema de pagos
- [ ] Chat en tiempo real
- [ ] Reportes y estadísticas avanzadas
- [ ] Aplicación móvil

## 📄 Licencia

Este proyecto es de uso educativo y demostrativo.

---

Hecho con 💝 para animales gorditos y felices 🐾
