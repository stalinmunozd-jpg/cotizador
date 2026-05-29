"use client";

import { useEffect, useState } from "react";

type PlanUsuario = "gratis" | "premium" | "pro";

export default function EmpezarPage() {
  const [pruebaActivada, setPruebaActivada] = useState(false);
  const [planUsuario, setPlanUsuario] = useState<PlanUsuario>("gratis");
  const [empresaConfigurada, setEmpresaConfigurada] = useState(false);
  const [clientesRegistrados, setClientesRegistrados] = useState(false);
  const [productosRegistrados, setProductosRegistrados] = useState(false);
  const [cotizacionCreada, setCotizacionCreada] = useState(false);

  useEffect(() => {
    const planGuardado = localStorage.getItem("cotizafacil-plan");
    const fechaPruebaGuardada = localStorage.getItem(
      "cotizafacil-fecha-inicio-prueba"
    );

    if (planGuardado === "premium" || planGuardado === "pro") {
      setPlanUsuario(planGuardado);
    } else {
      localStorage.setItem("cotizafacil-plan", "gratis");
      setPlanUsuario("gratis");
    }

    if (!fechaPruebaGuardada) {
      localStorage.setItem(
        "cotizafacil-fecha-inicio-prueba",
        new Date().toISOString()
      );
    }

    const empresaGuardada = localStorage.getItem("cotizafacil-empresa");
    const clientesGuardados = localStorage.getItem("cotizafacil-clientes");
    const productosGuardados = localStorage.getItem("cotizafacil-productos");
    const cotizacionesGuardadas = localStorage.getItem(
      "cotizafacil-cotizaciones"
    );

    if (empresaGuardada) {
      const empresa = JSON.parse(empresaGuardada);
      setEmpresaConfigurada(
        Boolean(empresa.nombre || empresa.ruc || empresa.logo)
      );
    }

    if (clientesGuardados) {
      const clientes = JSON.parse(clientesGuardados);
      setClientesRegistrados(Array.isArray(clientes) && clientes.length > 0);
    }

    if (productosGuardados) {
      const productos = JSON.parse(productosGuardados);
      setProductosRegistrados(Array.isArray(productos) && productos.length > 0);
    }

    if (cotizacionesGuardadas) {
      const cotizaciones = JSON.parse(cotizacionesGuardadas);
      setCotizacionCreada(Array.isArray(cotizaciones) && cotizaciones.length > 0);
    }

    setPruebaActivada(true);
  }, []);

  const pasosCompletos = [
    empresaConfigurada,
    clientesRegistrados,
    productosRegistrados,
    cotizacionCreada,
  ].filter(Boolean).length;

  const porcentajeAvance = Math.round((pasosCompletos / 4) * 100);

  function estadoPaso(completo: boolean) {
    return completo
      ? "bg-emerald-100 text-emerald-700"
      : "bg-amber-100 text-amber-700";
  }

  function obtenerProximoPaso() {
    if (!empresaConfigurada) {
      return {
        titulo: "Configura tu empresa",
        descripcion:
          "Empieza agregando tu logo, RUC, datos de contacto y hoja membretada.",
        href: "/empresa",
        boton: "Configurar mi empresa",
        icono: "🏢",
      };
    }

    if (!clientesRegistrados) {
      return {
        titulo: "Registra tu primer cliente",
        descripcion:
          "Guarda los datos de tus clientes para cotizar sin escribir todo otra vez.",
        href: "/clientes",
        boton: "Agregar cliente",
        icono: "👥",
      };
    }

    if (!productosRegistrados) {
      return {
        titulo: "Agrega productos o servicios",
        descripcion:
          "Crea tu catálogo para seleccionar precios y descripciones en segundos.",
        href: "/productos",
        boton: "Agregar productos",
        icono: "🧾",
      };
    }

    if (!cotizacionCreada) {
      return {
        titulo: "Crea tu primera cotización",
        descripcion:
          "Ya tienes lo básico listo. Ahora puedes preparar tu primera cotización profesional.",
        href: "/cotizaciones",
        boton: "Crear cotización",
        icono: "💼",
      };
    }

    return {
      titulo: "Todo listo para trabajar",
      descripcion:
        "Ya configuraste la base del sistema. Desde el Dashboard puedes controlar clientes, productos y cotizaciones.",
      href: "/dashboard",
      boton: "Ir al Dashboard",
      icono: "🚀",
    };
  }

  const proximoPaso = obtenerProximoPaso();

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white md:px-12">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center">
        <div className="grid w-full gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <section>
            <div className="inline-flex rounded-full bg-cyan-400 px-4 py-2 text-sm font-black text-slate-950">
              {planUsuario === "pro"
                ? "🏆 Plan Pro Empresarial activo"
                : planUsuario === "premium"
                ? "⭐ Plan Premium activo"
                : "🎁 Prueba gratis activada"}
            </div>

            <h1 className="mt-6 text-4xl font-black leading-tight md:text-6xl">
              Bienvenido a CotizaFácil. Avanza paso a paso.
            </h1>

            <p className="mt-5 max-w-2xl text-lg text-slate-300">
              Configura lo necesario para crear cotizaciones profesionales en
              minutos, sin confundirte y siguiendo un flujo claro.
            </p>

            <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/10 p-5">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-sm font-black uppercase tracking-wide text-cyan-300">
                    Tu avance inicial
                  </p>
                  <h2 className="mt-2 text-2xl font-black">
                    {porcentajeAvance}% configurado
                  </h2>
                  <p className="mt-1 text-sm text-slate-300">
                    Completa estos pasos para tener el sistema listo para
                    cotizar.
                  </p>
                </div>

                <a
                  href={proximoPaso.href}
                  className="rounded-2xl bg-cyan-400 px-6 py-4 text-center font-black text-slate-950 shadow-xl shadow-cyan-400/20 transition hover:-translate-y-1 hover:bg-cyan-300"
                >
                  {proximoPaso.icono} {proximoPaso.boton}
                </a>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-cyan-400 transition-all"
                  style={{ width: `${porcentajeAvance}%` }}
                />
              </div>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a
                href="/empresa"
                className="rounded-2xl bg-white/10 p-4 transition hover:-translate-y-1 hover:bg-white/15"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-3xl">🏢</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoPaso(
                      empresaConfigurada
                    )}`}
                  >
                    {empresaConfigurada ? "Listo" : "Pendiente"}
                  </span>
                </div>

                <h3 className="mt-3 font-black">1. Configura tu empresa</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Logo, RUC, correo, dirección y hoja membretada.
                </p>
              </a>

              <a
                href="/clientes"
                className="rounded-2xl bg-white/10 p-4 transition hover:-translate-y-1 hover:bg-white/15"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-3xl">👥</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoPaso(
                      clientesRegistrados
                    )}`}
                  >
                    {clientesRegistrados ? "Listo" : "Pendiente"}
                  </span>
                </div>

                <h3 className="mt-3 font-black">2. Registra clientes</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Guarda contactos para cotizar más rápido.
                </p>
              </a>

              <a
                href="/productos"
                className="rounded-2xl bg-white/10 p-4 transition hover:-translate-y-1 hover:bg-white/15"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-3xl">🧾</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoPaso(
                      productosRegistrados
                    )}`}
                  >
                    {productosRegistrados ? "Listo" : "Pendiente"}
                  </span>
                </div>

                <h3 className="mt-3 font-black">3. Agrega productos</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Crea tu catálogo de productos o servicios.
                </p>
              </a>

              <a
                href="/cotizaciones"
                className="rounded-2xl bg-white/10 p-4 transition hover:-translate-y-1 hover:bg-white/15"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-3xl">💼</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoPaso(
                      cotizacionCreada
                    )}`}
                  >
                    {cotizacionCreada ? "Listo" : "Pendiente"}
                  </span>
                </div>

                <h3 className="mt-3 font-black">4. Cotiza en minutos</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Crea, descarga y envía tus cotizaciones.
                </p>
              </a>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={proximoPaso.href}
                className="rounded-2xl bg-cyan-400 px-8 py-5 text-center text-lg font-black text-slate-950 shadow-xl shadow-cyan-400/20 transition hover:-translate-y-1 hover:bg-cyan-300"
              >
                {proximoPaso.icono} {proximoPaso.boton}
              </a>

              <a
                href="/dashboard"
                className="rounded-2xl bg-white px-8 py-5 text-center text-lg font-black text-slate-950 transition hover:-translate-y-1 hover:bg-slate-100"
              >
                🏠 Ir al Dashboard
              </a>
            </div>

            {pruebaActivada && (
              <p className="mt-5 text-sm text-cyan-300">
                {planUsuario === "pro"
                  ? "Tu plan Pro Empresarial está activo."
                  : planUsuario === "premium"
                  ? "Tu plan Premium está activo."
                  : "Tu prueba gratis ya está lista para usar."}
              </p>
            )}
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur">
            <div className="rounded-[1.5rem] bg-white p-6 text-slate-950">
              <div className="mx-auto flex h-32 w-48 items-center justify-center rounded-2xl bg-slate-950 text-6xl">
                🦊
              </div>

              <div className="mx-auto h-4 w-24 rounded-b-xl bg-slate-800" />

              <div className="mt-6 rounded-2xl bg-cyan-50 p-5">
                <p className="text-sm font-black text-cyan-700">
                  {planUsuario === "pro"
                    ? "Plan Pro Empresarial"
                    : planUsuario === "premium"
                    ? "Plan Premium"
                    : "Tu asistente comercial"}
                </p>

                <h2 className="mt-2 text-2xl font-black">
                  {proximoPaso.titulo}
                </h2>

                <p className="mt-2 text-sm text-slate-600">
                  {proximoPaso.descripcion}
                </p>

                <a
                  href={proximoPaso.href}
                  className="mt-5 inline-block rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800"
                >
                  Continuar ahora
                </a>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                  <span className="text-sm font-bold">Empresa</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoPaso(
                      empresaConfigurada
                    )}`}
                  >
                    {empresaConfigurada ? "Lista" : "Pendiente"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                  <span className="text-sm font-bold">Clientes</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoPaso(
                      clientesRegistrados
                    )}`}
                  >
                    {clientesRegistrados ? "Listos" : "Pendiente"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                  <span className="text-sm font-bold">Productos</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoPaso(
                      productosRegistrados
                    )}`}
                  >
                    {productosRegistrados ? "Listos" : "Pendiente"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                  <span className="text-sm font-bold">Primera cotización</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoPaso(
                      cotizacionCreada
                    )}`}
                  >
                    {cotizacionCreada ? "Lista" : "Pendiente"}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
