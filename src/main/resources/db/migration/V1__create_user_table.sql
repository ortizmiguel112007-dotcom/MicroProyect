-- Tabla de usuarios.
-- "user" es una palabra reservada en PostgreSQL, por eso va entre comillas.
CREATE TABLE IF NOT EXISTS "user" (
    id       BIGSERIAL PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    gmail    VARCHAR(150) NOT NULL,
    password VARCHAR(100) NOT NULL
);

-- Gmail unico sin distinguir mayusculas/minusculas.
CREATE UNIQUE INDEX IF NOT EXISTS ux_user_gmail_lower ON "user" (lower(gmail));
