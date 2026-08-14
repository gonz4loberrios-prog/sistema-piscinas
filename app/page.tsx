import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-sky-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-lg font-bold text-sky-700">AquaMantención</span>
          <Link
            href="/agendar"
            className="rounded-full bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700"
          >
            Agenda tu mantención
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-gradient-to-b from-sky-50 to-white">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-6 py-20 text-center">
            <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Tu piscina cristalina, lista para usar sin mover un dedo
            </h1>
            <p className="max-w-xl text-lg text-slate-600">
              Mantención profesional programada por comuna. Elige tu sector,
              agenda en los días disponibles y nosotros vamos a tu casa.
            </p>
            <Link
              href="/agendar"
              className="rounded-full bg-sky-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-sky-200 transition-colors hover:bg-sky-700"
            >
              Consultar disponibilidad en mi comuna
            </Link>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 py-16">
          <h2 className="mb-8 text-center text-2xl font-semibold text-slate-900">
            ¿Cómo funciona?
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                paso: "1",
                titulo: "Elige tu comuna",
                texto:
                  "Selecciona tu sector y te mostramos los días en que cubrimos tu zona.",
              },
              {
                paso: "2",
                titulo: "Agenda tu visita",
                texto:
                  "Elige día y horario entre las opciones disponibles según tu zona.",
              },
              {
                paso: "3",
                titulo: "Disfruta tu piscina",
                texto:
                  "Nuestro equipo llega puntual y deja tu piscina lista para usar.",
              },
            ].map((item) => (
              <div
                key={item.paso}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">
                  {item.paso}
                </div>
                <h3 className="mb-1 font-semibold text-slate-900">
                  {item.titulo}
                </h3>
                <p className="text-sm text-slate-600">{item.texto}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-slate-100 bg-white">
          <div className="mx-auto w-full max-w-5xl px-6 py-16">
            <h2 className="mb-8 text-center text-2xl font-semibold text-slate-900">
              Planes transparentes por tamaño de piscina
            </h2>
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                { nombre: "Pequeña", detalle: "Hasta 20 m³", precio: "desde $30.000" },
                { nombre: "Mediana", detalle: "20 - 50 m³", precio: "desde $45.000" },
                { nombre: "Grande", detalle: "Más de 50 m³", precio: "desde $65.000" },
              ].map((plan) => (
                <div
                  key={plan.nombre}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center"
                >
                  <h3 className="text-lg font-semibold text-slate-900">
                    {plan.nombre}
                  </h3>
                  <p className="mb-4 text-sm text-slate-500">{plan.detalle}</p>
                  <p className="text-2xl font-bold text-sky-700">{plan.precio}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-slate-500">
              Mantención puntual o plan mensual. Químicos incluidos.
            </p>
          </div>
        </section>

        <section className="bg-sky-700">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-6 py-16 text-center">
            <h2 className="text-2xl font-semibold text-white">
              ¿Listo para dejar tu piscina en manos expertas?
            </h2>
            <Link
              href="/agendar"
              className="rounded-full bg-white px-8 py-3 text-base font-semibold text-sky-700 transition-colors hover:bg-sky-50"
            >
              Agendar mantención
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4 text-sm text-slate-400">
          <span>AquaMantención</span>
          <span>Santiago, Chile</span>
        </div>
      </footer>
    </div>
  );
}
