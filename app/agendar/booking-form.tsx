"use client";

import { useActionState, useMemo, useState } from "react";
import { crearAgendamiento } from "@/lib/actions";
import { DIAS_SEMANA } from "@/lib/types";
import type { ComunaConZona } from "@/lib/types";

type Props = {
  comunas: ComunaConZona[];
};

function proximosDias(diasPermitidos: number[]): string[] {
  const opciones: string[] = [];
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  hoy.setDate(hoy.getDate() + 1);

  for (let i = 0; i < 21 && opciones.length < 8; i++) {
    const d = new Date(hoy);
    d.setDate(hoy.getDate() + i);
    const iso = d.getDay() === 0 ? 7 : d.getDay();
    if (diasPermitidos.includes(iso)) {
      opciones.push(d.toISOString().slice(0, 10));
    }
  }
  return opciones;
}

export function BookingForm({ comunas }: Props) {
  const [state, formAction, pending] = useActionState(crearAgendamiento, {});
  const [comunaId, setComunaId] = useState("");
  const [fecha, setFecha] = useState("");
  const [bloque, setBloque] = useState("manana");

  const comuna = comunas.find((c) => c.id === comunaId);
  const diasDisponibles = useMemo(
    () => (comuna ? proximosDias(comuna.zonas.dias_semana) : []),
    [comuna]
  );

  if (state.ok) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <h2 className="mb-2 text-xl font-semibold text-emerald-800">
          ¡Solicitud recibida!
        </h2>
        <p className="text-emerald-700">
          Te contactaremos para confirmar el horario de tu mantención. Gracias
          por confiar en AquaMantención.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <label
          htmlFor="comuna"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Tu comuna *
        </label>
        <select
          id="comuna"
          name="comunaId"
          value={comunaId}
          onChange={(e) => {
            setComunaId(e.target.value);
            setFecha("");
          }}
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none"
        >
          <option value="" disabled>
            Selecciona tu comuna
          </option>
          {comunas.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      {comuna && (
        <div className="rounded-lg border border-sky-100 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          <p className="font-medium">
            Zona {comuna.zonas.nombre} · Máximo {comuna.zonas.capacidad_diaria}{" "}
            mantenciones por día
          </p>
          <p>
            Servimos en tu comuna los días:{" "}
            {comuna.zonas.dias_semana
              .map((d) => DIAS_SEMANA[d - 1])
              .join(", ")}
            .
          </p>
        </div>
      )}

      {diasDisponibles.length > 0 && (
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Elige el día *
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {diasDisponibles.map((d) => {
              const fechaDate = new Date(`${d}T12:00:00`);
              const etiqueta = fechaDate.toLocaleDateString("es-CL", {
                weekday: "short",
                day: "numeric",
                month: "short",
              });
              return (
                <label
                  key={d}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-center text-sm transition-colors ${
                    fecha === d
                      ? "border-sky-500 bg-sky-600 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:border-sky-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="fecha"
                    value={d}
                    className="sr-only"
                    checked={fecha === d}
                    onChange={() => setFecha(d)}
                  />
                  {etiqueta}
                </label>
              );
            })}
          </div>
        </div>
      )}

      {fecha && (
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Horario *
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { valor: "manana", etiqueta: "Mañana (09:00 - 13:00)" },
              { valor: "tarde", etiqueta: "Tarde (14:00 - 18:00)" },
            ].map((b) => (
              <label
                key={b.valor}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-center text-sm transition-colors ${
                  bloque === b.valor
                    ? "border-sky-500 bg-sky-600 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-sky-300"
                }`}
              >
                <input
                  type="radio"
                  name="bloque"
                  value={b.valor}
                  className="sr-only"
                  checked={bloque === b.valor}
                  onChange={() => setBloque(b.valor)}
                />
                {b.etiqueta}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="nombre"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Nombre completo *
          </label>
          <input
            id="nombre"
            name="nombre"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="telefono"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Teléfono *
          </label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            required
            placeholder="+56 9 ..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="direccion"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Dirección (calle y número) *
          </label>
          <input
            id="direccion"
            name="direccion"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tamanoPiscina"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Tamaño de la piscina
          </label>
          <select
            id="tamanoPiscina"
            name="tamanoPiscina"
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none"
          >
            <option value="" disabled>
              Selecciona
            </option>
            <option value="pequena">Pequeña (&lt; 20 m³)</option>
            <option value="mediana">Mediana (20 - 50 m³)</option>
            <option value="grande">Grande (&gt; 50 m³)</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="tipoAgua"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Tipo de agua
          </label>
          <select
            id="tipoAgua"
            name="tipoAgua"
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none"
          >
            <option value="" disabled>
              Selecciona
            </option>
            <option value="cloro">Cloro</option>
            <option value="salada">Salada</option>
          </select>
        </div>
      </div>

      {state.error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-sky-600 px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enviando..." : "Enviar solicitud"}
      </button>
    </form>
  );
}
