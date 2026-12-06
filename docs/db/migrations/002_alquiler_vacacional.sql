-- Migración 002 · Modelo de datos de EstanciaClara (Alquiler Vacacional)
-- Historia H10.2: 6 tablas con PK, FK, NOT NULL, UNIQUE y CHECK,
-- incluyendo la relación muchos a muchos (N:M) entre alojamientos y comodidades.

CREATE TABLE usuarios (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre      text        NOT NULL CHECK (char_length(trim(nombre)) BETWEEN 2 AND 100),
  correo      text        NOT NULL UNIQUE CHECK (position('@' IN correo) > 1),
  rol         text        NOT NULL DEFAULT 'huesped' CHECK (rol IN ('huesped', 'anfitrion', 'admin')),
  creado_en   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE alojamientos (
  id             integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  anfitrion_id   integer       NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo         text          NOT NULL CHECK (char_length(trim(titulo)) BETWEEN 3 AND 150),
  categoria      text          NOT NULL CHECK (categoria IN ('Playa', 'Cabanas', 'Ciudad', 'Lujo', 'Montana', 'Campo')),
  ubicacion      text          NOT NULL CHECK (char_length(trim(ubicacion)) BETWEEN 2 AND 120),
  precio_noche   numeric(10,2) NOT NULL CHECK (precio_noche > 0),
  max_huespedes  integer       NOT NULL DEFAULT 2 CHECK (max_huespedes BETWEEN 1 AND 30),
  latitud        numeric(9,6)  NOT NULL CHECK (latitud BETWEEN -90 AND 90),
  longitud       numeric(9,6)  NOT NULL CHECK (longitud BETWEEN -180 AND 180),
  creado_en      timestamptz   NOT NULL DEFAULT now()
);

CREATE TABLE reservas (
  id              integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  alojamiento_id  integer       NOT NULL REFERENCES alojamientos(id) ON DELETE CASCADE,
  huesped_id      integer       NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  fecha_inicio    date          NOT NULL,
  fecha_fin       date          NOT NULL,
  total_estimado  numeric(10,2) NOT NULL CHECK (total_estimado > 0),
  estado          text          NOT NULL DEFAULT 'confirmada' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada')),
  creado_en       timestamptz   NOT NULL DEFAULT now(),
  CONSTRAINT chk_reservas_rango_fechas CHECK (fecha_fin > fecha_inicio)
);

CREATE TABLE resenas (
  id              integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  alojamiento_id  integer     NOT NULL REFERENCES alojamientos(id) ON DELETE CASCADE,
  usuario_id      integer     NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  calificacion    integer     NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
  comentario      text        NOT NULL CHECK (char_length(trim(comentario)) BETWEEN 3 AND 1000),
  creado_en       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_resena_usuario_alojamiento UNIQUE (alojamiento_id, usuario_id)
);

CREATE TABLE comodidades (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre  text    NOT NULL UNIQUE CHECK (char_length(trim(nombre)) BETWEEN 2 AND 60),
  icono   text    NOT NULL DEFAULT 'check'
);

CREATE TABLE alojamiento_comodidades (
  alojamiento_id  integer NOT NULL REFERENCES alojamientos(id) ON DELETE CASCADE,
  comodidad_id    integer NOT NULL REFERENCES comodidades(id) ON DELETE CASCADE,
  PRIMARY KEY (alojamiento_id, comodidad_id)
);

CREATE INDEX idx_alojamientos_anfitrion ON alojamientos(anfitrion_id);
CREATE INDEX idx_alojamientos_categoria ON alojamientos(categoria);
CREATE INDEX idx_reservas_alojamiento_fechas ON reservas(alojamiento_id, fecha_inicio, fecha_fin);
CREATE INDEX idx_resenas_alojamiento ON resenas(alojamiento_id);
