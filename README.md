# CRUD de Usuarios

Aplicación web de ejemplo con **Java 21 + Spring Boot + Thymeleaf + PostgreSQL**.
Permite crear, listar, buscar, editar y eliminar usuarios mediante **modales**.

## Datos de cada usuario

| Columna | Tipo | Notas |
|---|---|---|
| `id` | BIGSERIAL | Clave primaria |
| `name` | VARCHAR(100) | Obligatorio |
| `gmail` | VARCHAR(150) | Obligatorio, único (sin distinguir mayúsculas) |
| `password` | VARCHAR(100) | Obligatorio, se guarda como hash BCrypt |

La tabla se llama `"user"` (entre comillas porque `user` es palabra reservada en PostgreSQL).

## Requisitos

- Java 21
- PostgreSQL en `127.0.0.1:5432` con el usuario `postgres` / `root`
- Maven no es necesario: el proyecto incluye el wrapper `./mvnw`

## Configuración

Las credenciales viven en `.env` (no se versiona):

```
DB_URL=jdbc:postgresql://127.0.0.1:5432/microproyect
DB_USERNAME=postgres
DB_PASSWORD=root
SERVER_PORT=8080
```

Si no existe, copia `.env.example`:

```bash
cp .env.example .env
```

## Puesta en marcha

1. Crear la base de datos (solo la primera vez):

```bash
chmod +x scripts/init-db.sh
./scripts/init-db.sh
```

2. Arrancar la aplicación:

```bash
./mvnw spring-boot:run
```

3. Abrir <http://localhost:8080>

Flyway crea automáticamente la tabla `"user"` al arrancar.

### Datos de prueba

Para cargar 20 usuarios y probar la paginación (contraseña `12345678` para todos):

```bash
./scripts/seed-users.sh
```

Si se ejecuta de nuevo, omite los gmail que ya existen.

## API REST

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/users?search=&page=0&size=8` | Lista paginada con búsqueda |
| POST | `/api/users` | Crea un usuario |
| PUT | `/api/users/{id}` | Actualiza un usuario (contraseña vacía = conservar) |
| DELETE | `/api/users/{id}` | Elimina un usuario |

Ejemplo:

```bash
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana Torres","gmail":"ana@gmail.com","password":"12345678"}'
```

Errores de validación devuelven `400` con `{ "message": "...", "errors": { "campo": "mensaje" } }`.
Un gmail repetido devuelve `409`.

## Estructura

```
src/main/java/com/microproyect/crud/
├── config/       → BCrypt y manejo global de errores
├── model/        → entidad User ("user")
├── repository/   → Spring Data JPA
├── service/      → lógica CRUD + búsqueda/paginación
└── web/          → controlador de la página y API REST
src/main/resources/
├── db/migration/ → V1__create_user_table.sql (Flyway)
├── templates/    → index.html (Bootstrap + modales)
└── static/       → app.js y styles.css
```

## Seguridad

- La contraseña se cifra con BCrypt antes de guardarse.
- La API nunca devuelve la contraseña ni su hash; la tabla solo muestra `••••••`.
- No se permite repetir gmail (índice único sobre `lower(gmail)`).
