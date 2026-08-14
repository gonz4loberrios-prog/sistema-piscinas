import { createClient } from "@/lib/supabase-server";
import { actualizarEstado } from "@/lib/actions";
import type { Agendamiento } from "@/lib/types";

const ESTADOS = ["pendiente", "confirmado", "en_ruta", "completado", "cancelado"];

const ETIQUETA_ESTADO: Record<string, string> = {
  pendiente: "Pendiente",
  confirmado: "Confirmado",
  en_ruta: "En ruta",
  completado: "Completado",
  cancelado: "Cancelado",
};

export default async function AdminPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("agendamientos")
    .select(
      "*, clientes(nombre, telefono, direccion, comunas(nombre))"
    )
    .order("fecha_servicio", { ascending: true });

  const agendamientos = (data ?? []) as (Agendamiento & {
    clientes: {
      nombre: string;
      telefono: string;
      direccion: string;
      comunas: { nombre: string } | null;
    } | null;
  })[];

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">
        Dashboard de agendamientos
      </h1>

      {agendamientos.length === 0 ? (
        <p className="text-slate-500">Aún no hay solicitudes.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Comuna</th>
                <th className="px-4 py-3 font-medium">Bloque</th>
                <th className="px-4 py-3 font-medium">Piscina</th>
                <th className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {agendamientos.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    {new Date(`${a.fecha_servicio}T12:00:00`).toLocaleDateString(
                      "es-CL",
                      { weekday: "short", day: "numeric", month: "short" }
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {a.clientes?.nombre}
                    </div>
                    <div className="text-slate-500">
                      {a.clientes?.telefono} · {a.clientes?.direccion}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {a.clientes?.comunas?.nombre ?? "—"}
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600">
                    {a.bloque_horario}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {a.tamano_piscina ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <form action={actualizarEstado} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={a.id} />
                      <select
                        name="estado"
                        defaultValue={a.estado}
                        className="rounded-lg border border-slate-300 px-2 py-1.5 text-slate-700 focus:border-sky-500 focus:outline-none"
                      >
                        {ESTADOS.map((e) => (
                          <option key={e} value={e}>
                            {ETIQUETA_ESTADO[e]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700"
                      >
                        Guardar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
