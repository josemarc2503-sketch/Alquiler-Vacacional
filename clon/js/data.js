const ALOJAMIENTOS = [
  {
    id: 1,
    titulo: "Casa frente al mar en Choroní",
    ubicacion: "Choroní, Aragua",
    categoria: "playa",
    precioNoche: 85,
    calificacion: 4.92,
    huespedes: 4,
    habitaciones: 2,
    imagen: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80",
    descripcion: "Casa luminosa con terraza frente al mar, ideal para desconectar con brisa tropical.",
    servicios: ["Wifi de alta velocidad", "Terraza con vista al mar", "Cocina equipada", "Aire acondicionado"],
    coords: { x: 28, y: 35 },
    reservas: [
      { inicio: "2026-12-10", fin: "2026-12-15" }
    ]
  },
  {
    id: 2,
    titulo: "Cabaña de madera en Mérida",
    ubicacion: "Mucuchíes, Mérida",
    categoria: "montana",
    precioNoche: 65,
    calificacion: 4.88,
    huespedes: 3,
    habitaciones: 1,
    imagen: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=800&q=80",
    descripcion: "Refugio acogedor con chimenea y vista panorámica a los páramos andinos.",
    servicios: ["Chimenea", "Estacionamiento privado", "Calefacción", "Vista a la montaña"],
    coords: { x: 18, y: 62 },
    reservas: [
      { inicio: "2026-12-20", fin: "2026-12-25" }
    ]
  },
  {
    id: 3,
    titulo: "Loft moderno en Altamira",
    ubicacion: "Caracas, Distrito Capital",
    categoria: "ciudad",
    precioNoche: 75,
    calificacion: 4.95,
    huespedes: 2,
    habitaciones: 1,
    imagen: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
    descripcion: "Apartamento estilo loft cerca de cafés, parques y estaciones de metro.",
    servicios: ["Zona de trabajo", "Wifi 300 Mbps", "Aire acondicionado", "Seguridad 24/7"],
    coords: { x: 54, y: 30 },
    reservas: []
  },
  {
    id: 4,
    titulo: "Villa ecológica en Canaima",
    ubicacion: "Canaima, Bolívar",
    categoria: "cabana",
    precioNoche: 110,
    calificacion: 4.97,
    huespedes: 6,
    habitaciones: 3,
    imagen: "https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=800&q=80",
    descripcion: "Cabaña sustentable rodeada de naturaleza con acceso directo a senderos.",
    servicios: ["Desayuno incluido", "Guía local", "Terraza privada", "Energía solar"],
    coords: { x: 76, y: 68 },
    reservas: [
      { inicio: "2026-12-01", fin: "2026-12-05" }
    ]
  }
];