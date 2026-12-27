-- H10.5: Índice para acelerar la búsqueda principal de alojamientos
CREATE INDEX IF NOT EXISTS idx_alojamientos_categoria_ubicacion_precio
  ON alojamientos (categoria, ubicacion, precio_noche);