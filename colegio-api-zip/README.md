# 🏫 API RESTful - Sistema Básico de Colegio (MongoDB / NoSQL)
### GA6-220501123-AA2-EV01 | SENA - Construcción de API

---

## 📋 Descripción

Versión **NoSQL** de la API del Sistema de Colegio, usando **MongoDB Atlas** como base de datos y **Mongoose** como ODM (Object Document Mapper). Reemplaza la versión relacional (SQLite) anterior.

### Diseño de datos NoSQL

A diferencia de SQL (tablas relacionadas con `JOIN`), aquí se modela por **documentos**:

- **`grados`**, **`materias`**, **`profesores`**, **`usuarios`** → colecciones independientes.
- **`estudiantes`** → cada documento de estudiante **embebe**:
  - `notas[]` — todas sus calificaciones, con referencia (`ObjectId`) a materia y profesor.
  - `matriculas[]` — su historial de matrículas por año lectivo.

Esto aprovecha la naturaleza de MongoDB: los datos que casi siempre se consultan juntos (un estudiante y sus notas) viven en el mismo documento, evitando JOINs costosos.

```
estudiante {
  _id, nombres, apellidos, email, grado_actual (ref → grados),
  notas: [
    { materia (ref), profesor (ref), periodo, año_lectivo, nota, observaciones }
  ],
  matriculas: [
    { grado (ref), año_lectivo, estado }
  ]
}
```

---

## 🛠️ Tecnologías

| Tecnología | Rol |
|---|---|
| Node.js + Express | Servidor / framework API |
| MongoDB Atlas | Base de datos NoSQL (nube) |
| Mongoose | ODM — modelado de esquemas y validación |
| jsonwebtoken | Autenticación JWT |
| bcryptjs | Cifrado de contraseñas |

---

## ⚡ Configuración paso a paso (MongoDB Atlas)

### 1. Crear cuenta y clúster gratuito

1. Ve a **https://www.mongodb.com/cloud/atlas/register** y crea una cuenta gratuita.
2. Crea un nuevo proyecto y luego un clúster **M0 (gratis)**.
3. Elige cualquier proveedor/región cercana y espera a que se aprovisione (1-3 min).

### 2. Crear usuario de base de datos

1. En el panel izquierdo: **Database Access** → **Add New Database User**.
2. Usuario y contraseña (autenticación por password). **Guarda la contraseña**, la necesitarás.
3. Dale rol **Read and write to any database**.

### 3. Permitir tu IP

1. En el panel izquierdo: **Network Access** → **Add IP Address**.
2. Para desarrollo, puedes usar **Allow Access from Anywhere** (`0.0.0.0/0`).

### 4. Obtener tu cadena de conexión

1. En **Database** → botón **Connect** sobre tu clúster.
2. Elige **Drivers** → Node.js.
3. Copia la cadena, similar a:
   ```
   mongodb+srv://<usuario>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### 5. Configurar el archivo `.env`

Abre `.env` en la raíz del proyecto y reemplaza:

```env
MONGODB_URI=mongodb+srv://TU_USUARIO:TU_PASSWORD@TU_CLUSTER.mongodb.net/colegio_db?retryWrites=true&w=majority
```

⚠️ Reemplaza `TU_USUARIO`, `TU_PASSWORD` y `TU_CLUSTER` con tus datos reales. Si tu contraseña tiene caracteres especiales (`@`, `#`, `%`...), debes codificarlos en formato URL (ej: `@` → `%40`).

---

## ▶️ Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Poblar la base de datos con datos de ejemplo
npm run seed

# 3. Iniciar el servidor
npm start
```

Si todo está bien configurado verás:
```
✅  Conectado a MongoDB Atlas
📦  Base de datos: colegio_db
🏫  Sistema de Colegio - API RESTful (MongoDB)
✅  Servidor ejecutándose en http://localhost:3000
```

---

## 🔑 Autenticación

Igual que la versión anterior: JWT en el header `Authorization: Bearer <token>`.

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `Admin2024*` | Administrador total |
| `secretaria` | `Secre2024*` | Gestión académica |
| `docente1` | `Docente2024*` | Registro de notas |

---

## 📌 Diferencias clave vs. la versión SQL

| Aspecto | Versión SQL (anterior) | Versión MongoDB (actual) |
|---|---|---|
| IDs | Números autoincrementales (`1`, `2`...) | `ObjectId` (cadena de 24 caracteres hex) |
| Notas | Tabla `notas` separada con FKs | Arreglo `notas[]` embebido en cada estudiante |
| Matrículas | Tabla `matriculas` separada | Arreglo `matriculas[]` embebido en cada estudiante |
| Consultas relacionadas | `JOIN` | `populate()` (referencias) o `$lookup` (aggregation) |
| Validaciones | `CHECK` en SQL | Validadores de Mongoose en el schema |

### ⚠️ Importante sobre los IDs

Como ahora los IDs son `ObjectId` de MongoDB, **debes copiar el `_id` real** que devuelve la API al crear o listar un registro — no uses `1`, `2`, `3` como en la versión SQL. Ejemplo de un `_id` válido:
```
"65f1a2b3c4d5e6f7a8b9c0d1"
```

---

## 📌 Endpoints disponibles

### 🔐 Autenticación
| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/perfil` | Ver perfil propio |

### 👨‍🎓 Estudiantes
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/estudiantes` | Listar (filtros: activo, grado_id, buscar) |
| GET | `/api/estudiantes/:id` | Obtener con notas y matrículas embebidas |
| POST | `/api/estudiantes` | Crear nuevo |
| PUT | `/api/estudiantes/:id` | Actualizar |
| DELETE | `/api/estudiantes/:id` | Desactivar |
| GET | `/api/estudiantes/:id/notas` | Ver notas embebidas |
| POST | `/api/estudiantes/:id/notas` | Agregar una nota |

### 👨‍🏫 Profesores / 📚 Materias / 🏷️ Grados
CRUD estándar en `/api/profesores`, `/api/materias`, `/api/grados`.

### 📝 Notas (consultas globales vía aggregation)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/notas` | Listar notas de todos los estudiantes (filtros) |
| GET | `/api/notas/promedio/:estudiante_id` | Promedio por materia |
| PUT | `/api/notas/:estudiante_id/:nota_id` | Actualizar nota embebida |
| DELETE | `/api/notas/:estudiante_id/:nota_id` | Eliminar nota embebida |

### 📋 Matrículas
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/matriculas` | Listar todas |
| POST | `/api/matriculas` | Registrar |
| PATCH | `/api/matriculas/:estudiante_id/:matricula_id/estado` | Cambiar estado |
| DELETE | `/api/matriculas/:estudiante_id/:matricula_id` | Eliminar |

---

## 📬 Ejemplos para Postman

### 1. Login
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{ "username": "admin", "password": "Admin2024*" }
```

### 2. Crear estudiante
```http
POST http://localhost:3000/api/estudiantes
Authorization: Bearer <token>
Content-Type: application/json

{
  "nombres": "Laura",
  "apellidos": "Hernández",
  "email": "l.hernandez@est.co",
  "grado_id": "<_id_de_un_grado>"
}
```
> Primero haz `GET /api/grados` para copiar un `_id` real de grado.

### 3. Agregar nota a un estudiante
```http
POST http://localhost:3000/api/estudiantes/<_id_estudiante>/notas
Authorization: Bearer <token>
Content-Type: application/json

{
  "materia": "<_id_materia>",
  "profesor": "<_id_profesor>",
  "periodo": 1,
  "año_lectivo": 2024,
  "nota": 4.5,
  "observaciones": "Excelente desempeño"
}
```

### 4. Consultar promedio
```http
GET http://localhost:3000/api/notas/promedio/<_id_estudiante>?año_lectivo=2024
Authorization: Bearer <token>
```

---

## 🗂️ Estructura del proyecto

```
colegio-api-mongo/
├── src/
│   ├── app.js                    # Punto de entrada
│   ├── config/
│   │   ├── db.js                 # Conexión a MongoDB Atlas
│   │   └── seed.js               # Poblar datos de ejemplo (npm run seed)
│   ├── models/                   # Esquemas Mongoose
│   │   ├── Grado.js
│   │   ├── Materia.js
│   │   ├── Profesor.js
│   │   ├── Estudiante.js         # Con notas[] y matriculas[] embebidos
│   │   └── Usuario.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js       # Maneja errores específicos de Mongoose
│   ├── controllers/
│   └── routes/
├── .env                          # Configura aquí tu MONGODB_URI
├── package.json
└── README.md
```

---

## ⚙️ Buenas prácticas implementadas

- ✅ Modelado de documentos aprovechando embedding NoSQL
- ✅ Validaciones declarativas en los esquemas Mongoose (`required`, `min`, `max`, `enum`)
- ✅ Referencias (`ref`) + `populate()` para datos relacionados
- ✅ Aggregation Pipeline para consultas globales sobre datos embebidos
- ✅ Autenticación JWT con control de roles (RBAC)
- ✅ Manejo centralizado de errores (incluye errores específicos de Mongoose/MongoDB)
- ✅ Variables de entorno para credenciales sensibles
- ✅ Eliminación lógica (soft delete) para estudiantes y profesores

---

*Desarrollado para la evidencia GA6-220501123-AA2-EV01 - SENA*
