"use client";

import { useEffect, useState } from "react";

type PlanUsuario = "gratis" | "premium" | "pro";

type Toast = {
  mensaje: string;
  tipo: "success" | "error" | "info";
};

const DIAS_PRUEBA_PREMIUM = 14;

export default function PlanesPage() {
  const [planUsuario, setPlanUsuario] = useState<PlanUsuario>("gratis");
  const [fechaInicioPrueba, setFechaInicioPrueba] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  useEffect(() => {
    const planGuardado = localStorage.getItem("cotizafacil-plan");
    const fechaGuardada = localStorage.getItem(
      "cotizafacil-fecha-inicio-prueba"
    );

    if (planGuardado === "premium" || planGuardado === "pro") {
      setPlanUsuario(planGuardado);
    } else {
      setPlanUsuario("gratis");
    }

    if (fechaGuardada) {
      setFechaInicioPrueba(fechaGuardada);
    } else {
      const hoy = new Date().toISOString();
      localStorage.setItem("cotizafacil-fecha-inicio-prueba", hoy);
      setFechaInicioPrueba(hoy);
    }
  }, []);

  const diasUsados = fechaInicioPrueba
    ? Math.floor(
        (new Date().getTime() - new Date(fechaInicioPrueba).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  const diasRestantesPrueba = Math.max(DIAS_PRUEBA_PREMIUM - diasUsados, 0);

  const pruebaActiva = planUsuario === "gratis" && diasRestantesPrueba > 0;
  const pruebaTerminada =
    planUsuario === "gratis" && diasRestantesPrueba === 0;
  const accesoCotizaciones = (planUsuario === "premium" || planUsuario === "pro" || pruebaActiva);

  function mostrarToast(
    mensaje: string,
    tipo: "success" | "error" | "info" = "info"
  ) {
    setToast({ mensaje, tipo });

    setTimeout(() => {
      setToast(null);
    }, 3500);
  }

  function activarPremium() {
    localStorage.setItem("cotizafacil-plan", "premium");
    setPlanUsuario("premium");
    mostrarToast("Plan Premium activado correctamente.", "success");
  }

  function activarPro() {
    localStorage.setItem("cotizafacil-plan", "pro");
    setPlanUsuario("pro");
    mostrarToast("Plan Pro Empresarial activado correctamente.", "success");
  }

  function volverGratis() {
    localStorage.setItem("cotizafacil-plan", "gratis");
    setPlanUsuario("gratis");
    mostrarToast("Volviste al plan gratis.", "info");
  }

  function reiniciarPrueba() {
    const hoy = new Date().toISOString();

    localStorage.setItem("cotizafacil-fecha-inicio-prueba", hoy);
    localStorage.setItem("cotizafacil-plan", "gratis");

    setFechaInicioPrueba(hoy);
    setPlanUsuario("gratis");

    mostrarToast("Prueba gratis reiniciada correctamente.", "success");
  }

  function simularPruebaVencida() {
    const fechaVieja = new Date();
    fechaVieja.setDate(fechaVieja.getDate() - 20);

    localStorage.setItem(
      "cotizafacil-fecha-inicio-prueba",
      fechaVieja.toISOString()
    );
    localStorage.setItem("cotizafacil-plan", "gratis");

    setFechaInicioPrueba(fechaVieja.toISOString());
    setPlanUsuario("gratis");

    mostrarToast("Prueba vencida simulada correctamente.", "info");
  }

  const beneficiosPremium = [
    "Hasta 40 cotizaciones mensuales",
    "Clientes ilimitados",
    "Productos y servicios ilimitados",
    "Descargar cotizaciones en PDF",
    "Enviar por WhatsApp o Gmail",
    "Logo y datos de empresa",
    "Hoja membretada personalizada",
    "Sin marca de agua",
  ];

  const beneficiosPro = [
    "Hasta 100 cotizaciones mensuales",
    "Todo lo del plan Premium",
    "Mayor capacidad comercial",
    "Dashboard de seguimiento",
    "Historial de cotizaciones",
    "Estados comerciales",
    "Soporte prioritario",
    "Configuración asistida inicial",
  ];

  const beneficiosGratis = [
    "Registrar clientes",
    "Registrar productos y servicios",
    "Configurar datos de empresa",
    "Guardar información base",
  ];

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      {toast && (
        <div className="fixed right-5 top-5 z-50">
          <div
            className={`rounded-2xl px-5 py-4 shadow-lg ${
              toast.tipo === "success"
                ? "bg-emerald-500 text-white"
                : toast.tipo === "error"
                ? "bg-red-500 text-white"
                : "bg-slate-950 text-white"
            }`}
          >
            <p className="text-sm font-semibold">{toast.mensaje}</p>
          </div>
        </div>
      )}

      <div className="border-b border-slate-200 bg-slate-950 p-4 text-white md:hidden">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-black">CotizaFácil</h1>
            <p className="text-xs text-slate-400">Menú principal</p>
          </div>

          <button
            type="button"
            onClick={() => setMenuMovilAbierto(!menuMovilAbierto)}
            className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-bold text-slate-950"
          >
            {menuMovilAbierto ? "Cerrar ✕" : "☰ Menú"}
          </button>
        </div>

        {menuMovilAbierto && (
          <nav className="mt-4 grid gap-2">
            <a
              href="/dashboard"
              className="rounded-xl bg-white/10 px-4 py-3 text-slate-200"
            >
              🏠 Dashboard
            </a>

            <a
              href="/clientes"
              className="rounded-xl bg-white/10 px-4 py-3 text-slate-200"
            >
              👥 Clientes
            </a>

            <a
              href="/productos"
              className="rounded-xl bg-white/10 px-4 py-3 text-slate-200"
            >
              🧾 Productos / Servicios
            </a>

            <a
              href="/cotizaciones"
              className="rounded-xl bg-white/10 px-4 py-3 text-slate-200"
            >
              💼 Cotizaciones
            </a>

            <a
              href="/empresa"
              className="rounded-xl bg-white/10 px-4 py-3 text-slate-200"
            >
              🏢 Mi empresa
            </a>

            <a
              href="/planes"
              className="rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
            >
              ⭐ Planes
            </a>
          </nav>
        )}
      </div>

      <div className="flex min-h-screen">
        <aside className="hidden w-72 border-r border-slate-200 bg-slate-950 p-6 text-white md:block">
          <h1 className="text-2xl font-bold">CotizaFácil</h1>
          <p className="mt-2 text-sm text-slate-400">
            Planes y acceso comercial
          </p>

          <nav className="mt-10 space-y-2">
            <a
              href="/dashboard"
              className="block rounded-xl px-4 py-3 text-slate-300 hover:bg-white/10"
            >
              🏠 Dashboard
            </a>

            <a
              href="/clientes"
              className="block rounded-xl px-4 py-3 text-slate-300 hover:bg-white/10"
            >
              👥 Clientes
            </a>

            <a
              href="/productos"
              className="block rounded-xl px-4 py-3 text-slate-300 hover:bg-white/10"
            >
              🧾 Productos / Servicios
            </a>

            <a
              href="/cotizaciones"
              className="block rounded-xl px-4 py-3 text-slate-300 hover:bg-white/10"
            >
              💼 Cotizaciones
            </a>

            <a
              href="/empresa"
              className="block rounded-xl px-4 py-3 text-slate-300 hover:bg-white/10"
            >
              🏢 Mi empresa
            </a>

            <a
              href="/planes"
              className="block rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
            >
              ⭐ Planes
            </a>
          </nav>
        </aside>

        <section className="flex-1 p-6 md:p-10">
          <div className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-sm md:p-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-center">
              <div>
                <p className="inline-flex rounded-full bg-cyan-400 px-4 py-2 text-sm font-black text-slate-950">
                  {planUsuario === "pro"
                    ? "🏆 Pro Empresarial activo"
                    : planUsuario === "premium"
                    ? "⭐ Premium activo"
                    : pruebaActiva
                    ? "🎁 Prueba gratis activa"
                    : "⚠️ Prueba finalizada"}
                </p>

                <h2 className="mt-5 text-3xl font-black leading-tight md:text-5xl">
                  {planUsuario === "pro"
                    ? "Tienes acceso empresarial a CotizaFácil."
                    : planUsuario === "premium"
                    ? "Tienes acceso completo a CotizaFácil."
                    : pruebaActiva
                    ? "Tu prueba gratis está activa."
                    : "Sigue creando cotizaciones sin interrupciones."}
                </h2>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 md:text-base">
                  {planUsuario === "pro"
                    ? "Puedes crear hasta 100 cotizaciones al mes, usar tu marca, enviar propuestas y dar seguimiento comercial con mayor capacidad."
                    : planUsuario === "premium"
                    ? "Puedes crear hasta 40 cotizaciones al mes, enviarlas, descargarlas e imprimirlas con tu marca y hoja membretada."
                    : pruebaActiva
                    ? `Te quedan ${diasRestantesPrueba} día(s) para usar las funciones principales de cotización, PDF, envío y seguimiento.`
                    : "Activa Premium para continuar creando cotizaciones profesionales, enviarlas por WhatsApp o correo y descargar PDFs con tu marca."}
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  {(planUsuario === "premium" || planUsuario === "pro" || pruebaActiva) ? (
                    <a
                      href="/cotizaciones"
                      className="rounded-xl bg-cyan-400 px-6 py-4 text-center font-black text-slate-950 hover:bg-cyan-300"
                    >
                      💼 Crear cotización
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={activarPremium}
                      className="rounded-xl bg-cyan-400 px-6 py-4 text-center font-black text-slate-950 hover:bg-cyan-300"
                    >
                      🚀 Activar Premium
                    </button>
                  )}

                  <a
                    href="/dashboard"
                    className="rounded-xl border border-white/20 px-6 py-4 text-center font-semibold text-white hover:bg-white/10"
                  >
                    Ir al Dashboard
                  </a>
                </div>
              </div>

              <div className="rounded-[1.5rem] bg-white/10 p-5">
                <p className="text-sm font-semibold text-slate-300">
                  Acceso a cotizaciones
                </p>

                <h3 className="mt-3 text-4xl font-black">
                  {accesoCotizaciones ? "Activo" : "Bloqueado"}
                </h3>

                <p className="mt-2 text-sm text-slate-300">
                  {planUsuario === "premium"
                    ? "Premium activo"
                    : pruebaActiva
                    ? `${diasRestantesPrueba} día(s) restantes`
                    : "Activa Premium para seguir cotizando"}
                </p>

                {planUsuario !== "premium" && (
                  <div className="mt-5">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>Prueba gratis</span>
                      <span>{diasRestantesPrueba} día(s)</span>
                    </div>

                    <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${
                          pruebaTerminada ? "bg-red-400" : "bg-cyan-400"
                        }`}
                        style={{
                          width: `${Math.min(
                            (diasUsados / DIAS_PRUEBA_PREMIUM) * 100,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-3">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Plan base
                  </p>
                  <h3 className="mt-2 text-3xl font-black text-slate-950">
                    Gratis
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Para configurar tu información inicial antes de empezar a cotizar.
                  </p>
                </div>

                <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-700">
                  $0
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {beneficiosGratis.map((beneficio) => (
                  <div
                    key={beneficio}
                    className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3"
                  >
                    <span>✅</span>
                    <p className="text-sm text-slate-700">{beneficio}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-700">
                  La creación de cotizaciones se bloquea cuando termina la prueba.
                </p>
                <p className="mt-1 text-xs text-amber-700">
                  Podrás seguir registrando clientes, productos y empresa.
                </p>
              </div>

              <button
                type="button"
                onClick={volverGratis}
                className="mt-6 w-full rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Mantener plan gratis
              </button>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] border-2 border-cyan-400 bg-slate-950 p-6 text-white shadow-2xl">
              <div className="absolute right-[-80px] top-[-80px] h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />

              <div className="relative">
                <div className="flex flex-col justify-between gap-4">
                  <div>
                    <p className="inline-flex rounded-full bg-cyan-400 px-4 py-2 text-sm font-black text-slate-950">
                      Más vendido
                    </p>

                    <h3 className="mt-5 text-4xl font-black">
                      Premium
                    </h3>

                    <p className="mt-2 text-sm text-slate-300">
                      Para emprendedores, profesionales y negocios que necesitan cotizar rápido.
                    </p>
                  </div>

                  <div className="rounded-3xl bg-white/10 p-5">
                    <p className="text-4xl font-black">$9.99</p>
                    <p className="text-sm text-slate-300">/mes · hasta 40 cotizaciones</p>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {beneficiosPremium.map((beneficio) => (
                    <div
                      key={beneficio}
                      className="flex items-center gap-3 rounded-2xl bg-white/10 p-3"
                    >
                      <span>✅</span>
                      <p className="text-sm text-slate-100">{beneficio}</p>
                    </div>
                  ))}
                </div>

                {planUsuario === "premium" ? (
                  <a
                    href="/cotizaciones"
                    className="mt-8 block w-full rounded-xl bg-emerald-500 px-6 py-4 text-center text-lg font-black text-white hover:bg-emerald-600"
                  >
                    ✅ Premium activo · Crear cotización
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={activarPremium}
                    className="mt-8 w-full rounded-xl bg-cyan-400 px-6 py-4 text-lg font-black text-slate-950 hover:bg-cyan-300"
                  >
                    🚀 Activar Premium
                  </button>
                )}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] border-2 border-amber-400 bg-white p-6 text-slate-950 shadow-xl">
              <div className="absolute right-[-80px] top-[-80px] h-56 w-56 rounded-full bg-amber-300/30 blur-3xl" />

              <div className="relative">
                <div className="flex flex-col justify-between gap-4">
                  <div>
                    <p className="inline-flex rounded-full bg-amber-400 px-4 py-2 text-sm font-black text-slate-950">
                      Para empresas
                    </p>

                    <h3 className="mt-5 text-4xl font-black">
                      Pro Empresarial
                    </h3>

                    <p className="mt-2 text-sm text-slate-600">
                      Para negocios con mayor volumen de cotizaciones y seguimiento comercial.
                    </p>
                  </div>

                  <div className="rounded-3xl bg-slate-950 p-5 text-white">
                    <p className="text-4xl font-black">$19.99</p>
                    <p className="text-sm text-slate-300">/mes · hasta 100 cotizaciones</p>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {beneficiosPro.map((beneficio) => (
                    <div
                      key={beneficio}
                      className="flex items-center gap-3 rounded-2xl bg-amber-50 p-3"
                    >
                      <span>✅</span>
                      <p className="text-sm text-slate-700">{beneficio}</p>
                    </div>
                  ))}
                </div>

                {planUsuario === "pro" ? (
                  <a
                    href="/cotizaciones"
                    className="mt-8 block w-full rounded-xl bg-emerald-500 px-6 py-4 text-center text-lg font-black text-white hover:bg-emerald-600"
                  >
                    ✅ Pro activo · Crear cotización
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={activarPro}
                    className="mt-8 w-full rounded-xl bg-amber-400 px-6 py-4 text-lg font-black text-slate-950 hover:bg-amber-300"
                  >
                    🏆 Activar Pro Empresarial
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-[2rem] bg-white p-6 shadow-sm">
            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl bg-cyan-50 p-5">
                <p className="text-3xl">💼</p>
                <h4 className="mt-3 font-black text-slate-950">
                  Crea cotizaciones
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Genera propuestas claras, ordenadas y profesionales.
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-50 p-5">
                <p className="text-3xl">📤</p>
                <h4 className="mt-3 font-black text-slate-950">
                  Envía al instante
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Comparte por WhatsApp, Gmail o PDF descargable.
                </p>
              </div>

              <div className="rounded-2xl bg-purple-50 p-5">
                <p className="text-3xl">📊</p>
                <h4 className="mt-3 font-black text-slate-950">
                  Da seguimiento
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Revisa enviadas, aprobadas, vencidas y pendientes.
                </p>
              </div>
            </div>
          </div>

          <details className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <summary className="cursor-pointer text-xl font-black text-slate-950">
              🛠️ Herramientas de desarrollo
            </summary>

            <p className="mt-2 text-sm text-slate-500">
              Estos botones son solo para pruebas internas mientras desarrollas CotizaFácil.
              Puedes ocultar esta sección cuando el sistema pase a producción.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={reiniciarPrueba}
                className="rounded-xl bg-cyan-50 px-5 py-3 text-sm font-bold text-cyan-700 hover:bg-cyan-100"
              >
                Reiniciar prueba
              </button>

              <button
                type="button"
                onClick={simularPruebaVencida}
                className="rounded-xl bg-red-50 px-5 py-3 text-sm font-bold text-red-600 hover:bg-red-100"
              >
                Simular prueba vencida
              </button>

              <button
                type="button"
                onClick={activarPremium}
                className="rounded-xl bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-700 hover:bg-emerald-100"
              >
                Simular Premium activo
              </button>

              <button
                type="button"
                onClick={activarPro}
                className="rounded-xl bg-amber-50 px-5 py-3 text-sm font-bold text-amber-700 hover:bg-amber-100"
              >
                Simular Pro activo
              </button>
            </div>
          </details>
        </section>
      </div>
    </main>
  );
}