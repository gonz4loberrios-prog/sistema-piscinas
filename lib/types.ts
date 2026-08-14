export type Zona = {
  id: string;
  nombre: string;
  dias_semana: number[];
  capacidad_diaria: number;
};

export type Comuna = {
  id: string;
  nombre: string;
  zona_id: string;
  zona?: Zona;
};

export type ComunaConZona = {
  id: string;
  nombre: string;
  zona_id: string;
  zonas: Zona;
};

export type Cliente = {
  id: string;
  nombre: string;
  telefono: string;
  email: string | null;
  direccion: string;
  comuna_id: string | null;
};

export type Agendamiento = {
  id: string;
  cliente_id: string;
  fecha_servicio: string;
  bloque_horario: "manana" | "tarde";
  tamano_piscina: "pequena" | "mediana" | "grande" | null;
  tipo_agua: "cloro" | "salada" | null;
  estado:
    | "pendiente"
    | "confirmado"
    | "en_ruta"
    | "completado"
    | "cancelado";
  monto_estimado: number | null;
  creado_en: string;
  clientes?: Cliente;
};

export const DIAS_SEMANA = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
