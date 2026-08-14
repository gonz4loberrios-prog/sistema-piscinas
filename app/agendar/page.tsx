import { createClient } from "@/lib/supabase-server";
import { BookingForm } from "./booking-form";
import type { ComunaConZona } from "@/lib/types";

export default async function AgendarPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("comunas")
    .select(
      "id, nombre, zona_id, zonas(id, nombre, dias_semana, capacidad_diaria)"
    )
    .order("nombre");

  const comunas = (data ?? []) as unknown as ComunaConZona[];

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-6 py-12">
      <h1 className="mb-1 text-3xl font-bold text-slate-900">
        Agenda tu mantención
      </h1>
      <p className="mb-8 text-slate-600">
        Selecciona tu comuna y te mostraremos los días disponibles para tu zona.
      </p>
      <BookingForm comunas={comunas} />
    </div>
  );
}
