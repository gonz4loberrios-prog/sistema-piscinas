"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";

type ZonaData = {
  nombre: string;
  dias_semana: number[];
  capacidad_diaria: number;
};

export type FormState = { error?: string; ok?: boolean };

export async function crearAgendamiento(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const direccion = String(formData.get("direccion") ?? "").trim();
  const comunaId = String(formData.get("comunaId") ?? "");
  const fecha = String(formData.get("fecha") ?? "");
  const bloque = String(formData.get("bloque") ?? "");
  const tamanoPiscina = String(formData.get("tamanoPiscina") ?? "");
  const tipoAgua = String(formData.get("tipoAgua") ?? "");

  if (!nombre || !telefono || !direccion || !comunaId || !fecha || !bloque) {
    return { error: "Completa todos los campos obligatorios." };
  }

  const supabase = await createClient();

  const { data: comuna, error: comunaError } = await supabase
    .from("comunas")
    .select("id, zona_id, zonas(nombre, dias_semana, capacidad_diaria)")
    .eq("id", comunaId)
    .single();

  if (comunaError || !comuna) {
    return { error: "La comuna seleccionada no es válida." };
  }

  const zona = (comuna as unknown as { zonas: ZonaData }).zonas;
  if (!zona) {
    return { error: "La comuna no tiene una zona asignada." };
  }

  const fechaDate = new Date(`${fecha}T12:00:00`);
  if (Number.isNaN(fechaDate.getTime())) {
    return { error: "Fecha no válida." };
  }

  const isoDay = fechaDate.getDay() === 0 ? 7 : fechaDate.getDay();
  if (!zona.dias_semana.includes(isoDay)) {
    return { error: "Ese día no hay servicio disponible en tu comuna." };
  }

  const manana = new Date();
  manana.setHours(0, 0, 0, 0);
  manana.setDate(manana.getDate() + 1);
  if (fechaDate < manana) {
    return { error: "Las reservas requieren al menos 1 día de anticipación." };
  }

  const { count } = await supabase
    .from("agendamientos")
    .select("id", { count: "exact", head: true })
    .eq("fecha_servicio", fecha)
    .eq("bloque_horario", bloque);

  if ((count ?? 0) >= zona.capacidad_diaria) {
    return {
      error: "Cupo lleno para ese día y horario. Elige otra opción.",
    };
  }

  const { data: cliente, error: clienteError } = await supabase
    .from("clientes")
    .insert({
      nombre,
      telefono,
      email: email || null,
      direccion,
      comuna_id: comunaId,
    })
    .select("id")
    .single();

  if (clienteError || !cliente) {
    return { error: "No se pudo registrar tus datos. Intenta de nuevo." };
  }

  const { error: agendamientoError } = await supabase
    .from("agendamientos")
    .insert({
      cliente_id: cliente.id,
      fecha_servicio: fecha,
      bloque_horario: bloque,
      tamano_piscina: tamanoPiscina || null,
      tipo_agua: tipoAgua || null,
    });

  if (agendamientoError) {
    return { error: "No se pudo agendar. Intenta de nuevo." };
  }

  return { ok: true };
}

export async function actualizarEstado(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const estado = String(formData.get("estado") ?? "");

  if (!id || !estado) return;

  const supabase = await createClient();
  await supabase.from("agendamientos").update({ estado }).eq("id", id);
  revalidatePath("/admin");
}
