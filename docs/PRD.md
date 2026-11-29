# PRD · Alquiler Vacacional

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno | Ivett |
| Proyecto n.º | Proyecto 1 — Alquiler Vacacional |
| Sitio de referencia | Airbnb (airbnb.com) |
| Compañero revisor | @usuario-companero-revisor |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema

Quienes buscan alojamiento temporal suelen perder tiempo revisando listados desactualizados, precios poco claros o propiedades ya ocupadas en las fechas deseadas, mientras que los anfitriones necesitan una forma ordenada de mostrar disponibilidad, ubicación y tarifas. Esto afecta tanto a viajeros que planifican escapadas rápidas desde el móvil como a quienes comparan opciones en pantalla grande. Una plataforma clara con búsqueda por fechas, mapa y detalle transparente resuelve esa fricción.

## 2. Usuarios

- **Usuario principal:** Viajero o huésped que busca alojamientos temporales por fechas, categoría y ubicación desde su teléfono (`375 px`) o computadora (`1280 px`), y guarda favoritos para comparar.
- **Usuario secundario:** Anfitrión o gestor de propiedades que publica alojamientos, define tarifas por noche y administra disponibilidad y reservas.

## 3. Objetivo y métrica de éxito

Permitir que un viajero encuentre y compare alojamientos disponibles para un rango de fechas y consulte el costo total de su estadía en menos de 30 segundos, sin errores en consola y con diseño responsivo en `375 px` y `1280 px`.

## 4. Alcance del MVP

Entre 5 y 8 funcionalidades que SÍ entran este semestre.

1. Exploración de alojamientos en cuadrícula responsiva con precio por noche, calificación y fotografía.
2. Búsqueda y filtrado por rango de fechas (`llegada` / `salida`) evitando solapamiento de reservas y filtrando por categoría.
3. Mapa interactivo sincronizado con los alojamientos y marcadores de precio.
4. Vista de detalle del alojamiento con galería/imagen, comodidades y calculadora automática de noches y total.
5. Lista de favoritos persistente con `localStorage` (y base relacional para el modelo de datos).
6. Gestión de alojamientos y reservas sobre base de datos PostgreSQL.

### Funcionalidades → carpetas de `src/` (screaming architecture)

Cada funcionalidad del alcance será una carpeta en `src/`. Nómbralas en inglés y en plural.

| Funcionalidad | Carpeta |
| --- | --- |
| Ejemplo: ventas | `src/sales` |
| Exploración y catálogo de alojamientos | `src/listings` |
| Búsqueda y disponibilidad por fechas | `src/availabilities` |
| Mapa y geolocalización | `src/maps` |
| Reservas y cálculo de estadía | `src/bookings` |
| Favoritos guardados | `src/favorites` |
| Reseñas y calificaciones | `src/reviews` |

## 5. Fuera de alcance

Lo que NO vas a construir.

- Pasarela de pagos real ni cobros con tarjeta de crédito/débito.
- Sistema de mensajería en tiempo real entre huésped y anfitrión.
- App nativa para iOS o Android (se prioriza web responsiva).
- Verificación de identidad documental o seguros de viaje.

## 6. Requisitos funcionales

| ID | Requisito | Prioridad (alta, media, baja) |
| --- | --- | --- |
| RF-01 | Listar alojamientos con título, ubicación, categoría, calificación y precio por noche en vista responsiva. | alta |
| RF-02 | Filtrar alojamientos por fecha de llegada, fecha de salida y categoría, excluyendo fechas ya reservadas. | alta |
| RF-03 | Mostrar marcadores de precio en el mapa sincronizados con los alojamientos filtrados. | alta |
| RF-04 | Abrir la vista de detalle de un alojamiento y calcular noches y costo total según fechas seleccionadas. | alta |
| RF-05 | Guardar y eliminar alojamientos en Favoritos de forma persistente (`localStorage` en el prototipo y persistencia en BD). | media |
| RF-06 | Registrar reseñas y calificaciones asociadas a un alojamiento. | baja |

## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.

## 8. Modelo de datos

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones.
GitHub dibuja diagramas Mermaid; edita este ejemplo:

```mermaid
erDiagram
  USUARIOS ||--o{ ALOJAMIENTOS : publica
  USUARIOS ||--o{ RESERVAS : realiza
  USUARIOS ||--o{ RESENAS : escribe
  ALOJAMIENTOS ||--o{ RESERVAS : tiene
  ALOJAMIENTOS ||--o{ RESENAS : recibe

  USUARIOS {
    int id PK
    text nombre
    text correo
    text rol
    timestamptz creado_en
  }

  ALOJAMIENTOS {
    int id PK
    int anfitrion_id FK
    text titulo
    text categoria
    text ubicacion
    numeric precio_noche
    int max_huespedes
    numeric latitud
    numeric longitud
  }

  RESERVAS {
    int id PK
    int alojamiento_id FK
    int huesped_id FK
    date fecha_inicio
    date fecha_fin
    numeric total_estimado
  }

  RESENAS {
    int id PK
    int alojamiento_id FK
    int usuario_id FK
    int calificacion
    text comentario
  }

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL UNIQUE,
  rol TEXT NOT NULL DEFAULT 'huesped',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alojamientos (
  id SERIAL PRIMARY KEY,
  anfitrion_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  categoria TEXT NOT NULL,
  ubicacion TEXT NOT NULL,
  precio_noche NUMERIC(10, 2) NOT NULL CHECK (precio_noche > 0),
  max_huespedes INTEGER NOT NULL CHECK (max_huespedes > 0),
  latitud NUMERIC(9, 6) NOT NULL,
  longitud NUMERIC(9, 6) NOT NULL
);

CREATE TABLE reservas (
  id SERIAL PRIMARY KEY,
  alojamiento_id INTEGER NOT NULL REFERENCES alojamientos(id) ON DELETE CASCADE,
  huesped_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  total_estimado NUMERIC(10, 2) NOT NULL CHECK (total_estimado >= 0),
  CONSTRAINT chk_fechas_validas CHECK (fecha_fin > fecha_inicio)
);

CREATE TABLE resenas (
  id SERIAL PRIMARY KEY,
  alojamiento_id INTEGER NOT NULL REFERENCES alojamientos(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  calificacion INTEGER NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
  comentario TEXT NOT NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);