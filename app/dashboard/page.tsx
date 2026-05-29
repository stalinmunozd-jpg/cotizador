"use client";

import { useEffect, useState } from "react";

type EstadoCotizacion =
  | "borrador"
  | "vista_previa"
  | "enviada"
  | "aprobada"
  | "rechazada"
  | "vencida";

type PlanUsuario = "gratis" | "premium" | "pro";

type Cliente = {
  nombre: string;
  identificacion: string;
  telefono: string;
  correo: string;
  direccion: string;
  logo: string;
};

type ItemCotizacion = {
  descripcion: string;
  cantidad: number;
  precio: number;
};

type CotizacionGuardada = {
  id: string;
  numeroCotizacion: string;
  fecha: string;
  cliente: Cliente;
  items: ItemCotizacion[];
  porcentajeIva: number;
  subtotal: number;
  iva: number;
  total: number;
  observaciones: string;
  condiciones: string;
  notasInternas?: string;
  fechaSeguimiento?: string;
  estado: EstadoCotizacion;
  creadaEn: string;
  cotizacionOrigen?: string;
};

type Empresa = {
  nombre?: string;
  ruc?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  logo?: string;
  hojaMembretada?: string;
};

type Producto = {
  id?: string;
  nombre: string;
  tipo: "producto" | "servicio";
  precio: string;
  iva: string;
  categoria?: string;
  descripcion: string;
};

type PanelActivo = "pendientes" | "seguimientos" | "aprobadas" | null;

const DIAS_PRUEBA_PREMIUM = 14;
const LIMITE_PREMIUM = 40;
const LIMITE_PRO = 100;

export default function DashboardPage() {
  const [cotizaciones, setCotizaciones] = useState<CotizacionGuardada[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [planUsuario, setPlanUsuario] = useState<PlanUsuario>("gratis");
  const [fechaInicioPrueba, setFechaInicioPrueba] = useState("");
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [panelActivo, setPanelActivo] = useState<PanelActivo>(null);

  useEffect(() => {
    const planGuardado = localStorage.getItem("cotizafacil-plan");
    const fechaPruebaGuardada = localStorage.getItem(
      "cotizafacil-fecha-inicio-prueba"
    );

    if (planGuardado === "premium" || planGuardado === "pro") {
      setPlanUsuario(planGuardado);
    } else {
      setPlanUsuario("gratis");
    }

    if (fechaPruebaGuardada) {
      setFechaInicioPrueba(fechaPruebaGuardada);
    } else {
      const hoy = new Date().toISOString();
      localStorage.setItem("cotizafacil-fecha-inicio-prueba", hoy);
      setFechaInicioPrueba(hoy);
    }

    const empresaStorage = localStorage.getItem("cotizafacil-empresa");
    const clientesStorage = localStorage.getItem("cotizafacil-clientes");
    const productosStorage = localStorage.getItem("cotizafacil-productos");
    const cotizacionesStorage = localStorage.getItem(
      "cotizafacil-cotizaciones"
    );

    if (empresaStorage) setEmpresa(JSON.parse(empresaStorage));
    if (clientesStorage) setClientes(JSON.parse(clientesStorage));
    if (productosStorage) setProductos(JSON.parse(productosStorage));
    if (cotizacionesStorage) setCotizaciones(JSON.parse(cotizacionesStorage));
  }, []);

  const hoy = new Date().toISOString().split("T")[0];

  const diasUsadosPrueba = fechaInicioPrueba
    ? Math.floor(
        (new Date().getTime() - new Date(fechaInicioPrueba).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  const diasRestantesPrueba = Math.max(
    DIAS_PRUEBA_PREMIUM - diasUsadosPrueba,
    0
  );

  const pruebaPremiumActiva =
    planUsuario === "gratis" && diasRestantesPrueba > 0;

  const pruebaTerminada =
    planUsuario === "gratis" && diasRestantesPrueba === 0;

  const inicioMesActual = new Date();
  inicioMesActual.setDate(1);
  inicioMesActual.setHours(0, 0, 0, 0);

  const cotizacionesDelMes = cotizaciones.filter(
    (cotizacion) =>
      new Date(cotizacion.creadaEn).getTime() >= inicioMesActual.getTime()
  ).length;

  const limiteCotizaciones =
    planUsuario === "pro"
      ? LIMITE_PRO
      : planUsuario === "premium"
      ? LIMITE_PREMIUM
      : pruebaPremiumActiva
      ? LIMITE_PREMIUM
      : 0;

  const cotizacionesRestantesMes = Math.max(
    limiteCotizaciones - cotizacionesDelMes,
    0
  );

  const porcentajeUsoCotizaciones =
    limiteCotizaciones > 0
      ? Math.min((cotizacionesDelMes / limiteCotizaciones) * 100, 100)
      : 0;

  const empresaConfigurada = Boolean(
    empresa?.nombre || empresa?.ruc || empresa?.logo
  );

  const cotizacionesAprobadas = cotizaciones.filter(
    (cotizacion) => cotizacion.estado === "aprobada"
  );

  const cotizacionesEnviadas = cotizaciones.filter(
    (cotizacion) => cotizacion.estado === "enviada"
  );

  const cotizacionesNoEnviadas = cotizaciones.filter(
    (cotizacion) => cotizacion.estado === "vista_previa"
  );

  const cotizacionesBorrador = cotizaciones.filter(
    (cotizacion) => cotizacion.estado === "borrador"
  );

  const cotizacionesPendientes = cotizaciones.filter(
    (cotizacion) =>
      cotizacion.estado === "borrador" ||
      cotizacion.estado === "vista_previa" ||
      cotizacion.estado === "enviada"
  );

  const valorAprobado = cotizacionesAprobadas.reduce(
    (total, cotizacion) => total + cotizacion.total,
    0
  );

  const seguimientosPendientes = cotizaciones.filter(
    (cotizacion) =>
      cotizacion.fechaSeguimiento &&
      cotizacion.fechaSeguimiento >= hoy &&
      cotizacion.estado !== "aprobada" &&
      cotizacion.estado !== "rechazada"
  );

  const seguimientosVencidos = cotizaciones.filter(
    (cotizacion) =>
      cotizacion.fechaSeguimiento &&
      cotizacion.fechaSeguimiento < hoy &&
      cotizacion.estado !== "aprobada" &&
      cotizacion.estado !== "rechazada"
  );

  const seguimientos = [...seguimientosVencidos, ...seguimientosPendientes];

  const ultimasCotizaciones = [...cotizaciones]
    .sort(
      (a, b) =>
        new Date(b.creadaEn).getTime() - new Date(a.creadaEn).getTime()
    )
    .slice(0, 5);

  function obtenerEstadoVisual(estado: EstadoCotizacion) {
    if (estado === "aprobada") {
      return {
        texto: "Aprobada",
        icono: "✅",
        clase: "bg-emerald-100 text-emerald-700",
      };
    }

    if (estado === "rechazada") {
      return {
        texto: "Rechazada",
        icono: "⚫",
        clase: "bg-slate-800 text-white",
      };
    }

    if (estado === "vencida") {
      return {
        texto: "Vencida",
        icono: "⏳",
        clase: "bg-orange-100 text-orange-700",
      };
    }

    if (estado === "enviada") {
      return {
        texto: "Enviada",
        icono: "📤",
        clase: "bg-cyan-100 text-cyan-700",
      };
    }

    if (estado === "vista_previa") {
      return {
        texto: "No enviada",
        icono: "🟡",
        clase: "bg-amber-100 text-amber-700",
      };
    }

    return {
      texto: "Borrador",
      icono: "📝",
      clase: "bg-red-100 text-red-700",
    };
  }

  function obtenerSiguientePaso() {
    if (!empresaConfigurada) {
      return {
        titulo: "Configura tu empresa",
        descripcion:
          "Agrega tu logo, RUC, datos de contacto y hoja membretada para que tus PDFs se vean profesionales.",
        href: "/empresa",
        boton: "Configurar empresa",
        icono: "🏢",
      };
    }

    if (clientes.length === 0) {
      return {
        titulo: "Registra tu primer cliente",
        descripcion:
          "Guarda tus contactos para crear cotizaciones más rápido y evitar escribir los mismos datos.",
        href: "/clientes",
        boton: "Agregar cliente",
        icono: "👥",
      };
    }

    if (productos.length === 0) {
      return {
        titulo: "Agrega productos o servicios",
        descripcion:
          "Crea tu catálogo para seleccionar precios y descripciones en segundos al cotizar.",
        href: "/productos",
        boton: "Agregar item",
        icono: "🧾",
      };
    }

    if (cotizaciones.length === 0) {
      return {
        titulo: "Crea tu primera cotización",
        descripcion:
          "Ya tienes lo básico. Ahora puedes generar una cotización profesional en minutos.",
        href: "/cotizaciones",
        boton: "Crear cotización",
        icono: "💼",
      };
    }

    if (cotizacionesNoEnviadas.length > 0) {
      return {
        titulo: "Envía tus cotizaciones pendientes",
        descripcion:
          "Tienes cotizaciones revisadas que todavía no han sido enviadas al cliente.",
        href: "/cotizaciones",
        boton: "Revisar pendientes",
        icono: "📭",
      };
    }

    return {
      titulo: "Da seguimiento a tus oportunidades",
      descripcion:
        "Revisa tus cotizaciones enviadas, aprobadas y pendientes para no perder ventas.",
      href: "/cotizaciones",
      boton: "Ver cotizaciones",
      icono: "📊",
    };
  }

  function renderListaPanel() {
    let titulo = "";
    let descripcion = "";
    let lista: CotizacionGuardada[] = [];

    if (panelActivo === "pendientes") {
      titulo = "Cotizaciones pendientes";
      descripcion = "Borradores, no enviadas o enviadas que requieren revisión.";
      lista = cotizacionesPendientes;
    }

    if (panelActivo === "seguimientos") {
      titulo = "Seguimientos";
      descripcion = "Cotizaciones con fecha de seguimiento pendiente o vencida.";
      lista = seguimientos;
    }

    if (panelActivo === "aprobadas") {
      titulo = "Cotizaciones aprobadas";
      descripcion = "Oportunidades que ya se convirtieron en venta.";
      lista = cotizacionesAprobadas;
    }

    if (!panelActivo) return null;

    return (
      <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-slate-950">{titulo}</h3>
            <p className="mt-1 text-sm text-slate-500">{descripcion}</p>
          </div>

          <button
            type="button"
            onClick={() => setPanelActivo(null)}
            className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-500 hover:bg-slate-200"
          >
            ✕
          </button>
        </div>

        {lista.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <p className="text-sm text-slate-500">
              No hay información para mostrar en esta sección.
            </p>
          </div>
        ) : (
          <div className="mt-5 max-h-[420px] space-y-3 overflow-y-auto">
            {lista.slice(0, 8).map((cotizacion) => {
              const estado = obtenerEstadoVisual(cotizacion.estado);

              return (
                <div
                  key={cotizacion.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                    <div>
                      <p className="font-bold text-slate-950">
                        {cotizacion.cliente.nombre || "Cliente sin nombre"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {cotizacion.numeroCotizacion} ·{" "}
                        {new Date(cotizacion.creadaEn).toLocaleDateString(
                          "es-EC"
                        )}
                      </p>

                      {cotizacion.fechaSeguimiento && (
                        <p className="mt-1 text-xs font-semibold text-amber-700">
                          📆 Seguimiento:{" "}
                          {new Date(
                            cotizacion.fechaSeguimiento
                          ).toLocaleDateString("es-EC")}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <p className="text-sm font-black text-slate-950">
                        ${cotizacion.total.toFixed(2)}
                      </p>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${estado.clase}`}
                      >
                        {estado.icono} {estado.texto}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <a
          href="/cotizaciones"
          className="mt-5 inline-block rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Ir a cotizaciones
        </a>
      </div>
    );
  }

  const siguientePaso = obtenerSiguientePaso();

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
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
              className="rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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
              className="rounded-xl bg-white/10 px-4 py-3 text-slate-200"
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
            Panel inicial
          </p>

          <nav className="mt-10 space-y-2">
            <a
              href="/dashboard"
              className="block rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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
              className="block rounded-xl px-4 py-3 text-slate-300 hover:bg-white/10"
            >
              ⭐ Planes
            </a>
          </nav>
        </aside>

        <section className="flex-1 p-6 md:p-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold">🏠 Dashboard</h2>
              <p className="mt-2 text-slate-600">
                Mira qué hacer ahora y accede rápido a lo más importante.
              </p>
            </div>

            <a
              href="/cotizaciones"
              className="rounded-xl bg-slate-950 px-5 py-3 text-center font-semibold text-white hover:bg-slate-800"
            >
              ➕ Crear cotización
            </a>
          </div>

          <div className="mt-8 rounded-[2rem] bg-slate-950 p-6 text-white shadow-sm md:p-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_0.7fr] lg:items-center">
              <div>
                <p className="inline-flex rounded-full bg-cyan-400 px-4 py-2 text-sm font-black text-slate-950">
                  {siguientePaso.icono} Próximo paso recomendado
                </p>

                <h3 className="mt-5 text-3xl font-black leading-tight md:text-4xl">
                  {siguientePaso.titulo}
                </h3>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 md:text-base">
                  {siguientePaso.descripcion}
                </p>

                <a
                  href={siguientePaso.href}
                  className="mt-6 inline-block rounded-xl bg-cyan-400 px-6 py-4 font-black text-slate-950 hover:bg-cyan-300"
                >
                  {siguientePaso.boton}
                </a>
              </div>

              <div className="rounded-3xl bg-white/10 p-5">
                <p className="text-sm font-semibold text-slate-300">
                  Estado de acceso
                </p>

                <h4 className="mt-3 text-3xl font-black">
                  {planUsuario === "pro"
                    ? "Pro Empresarial activo"
                    : planUsuario === "premium"
                    ? "Premium activo"
                    : pruebaPremiumActiva
                    ? "Prueba activa"
                    : "Prueba finalizada"}
                </h4>

                <p className="mt-2 text-sm text-slate-300">
                  {planUsuario === "pro"
                    ? `Tienes hasta ${LIMITE_PRO} cotizaciones al mes.`
                    : planUsuario === "premium"
                    ? `Tienes hasta ${LIMITE_PREMIUM} cotizaciones al mes.`
                    : pruebaPremiumActiva
                    ? `Te quedan ${diasRestantesPrueba} día(s) de prueba.`
                    : "Activa un plan para seguir creando cotizaciones."}
                </p>

                {pruebaTerminada && (
                  <a
                    href="/planes"
                    className="mt-5 inline-block rounded-xl bg-red-500 px-5 py-3 text-sm font-black text-white hover:bg-red-600"
                  >
                    Activar plan
                  </a>
                )}
              </div>
            </div>
          </div>

          {(planUsuario === "premium" || planUsuario === "pro" || pruebaPremiumActiva) && (
            <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Uso mensual de cotizaciones
                  </p>
                  <h3 className="mt-2 text-2xl font-black text-slate-950">
                    {cotizacionesDelMes}/{limiteCotizaciones} cotizaciones usadas
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {cotizacionesRestantesMes > 0
                      ? `Te quedan ${cotizacionesRestantesMes} cotización(es) disponibles este mes.`
                      : "Llegaste al límite mensual de tu plan."}
                  </p>
                </div>

                <a
                  href="/planes"
                  className={`rounded-xl px-5 py-3 text-center font-semibold ${
                    cotizacionesRestantesMes === 0
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "bg-slate-950 text-white hover:bg-slate-800"
                  }`}
                >
                  {cotizacionesRestantesMes === 0 ? "Cambiar plan" : "Ver planes"}
                </a>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${
                    cotizacionesRestantesMes === 0 ? "bg-red-500" : "bg-cyan-400"
                  }`}
                  style={{ width: `${porcentajeUsoCotizaciones}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <a
              href="/empresa"
              className="rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-4xl">🏢</p>
                  <h3 className="mt-4 text-lg font-black">Empresa</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {empresaConfigurada ? "Configurada" : "Pendiente"}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-black ${
                    empresaConfigurada
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {empresaConfigurada ? "Listo" : "Pendiente"}
                </span>
              </div>
            </a>

            <a
              href="/clientes"
              className="rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <p className="text-4xl">👥</p>
              <h3 className="mt-4 text-lg font-black">Clientes</h3>
              <p className="mt-2 text-3xl font-black">{clientes.length}</p>
              <p className="mt-1 text-sm text-slate-500">Registrados</p>
            </a>

            <a
              href="/productos"
              className="rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <p className="text-4xl">🧾</p>
              <h3 className="mt-4 text-lg font-black">Productos</h3>
              <p className="mt-2 text-3xl font-black">{productos.length}</p>
              <p className="mt-1 text-sm text-slate-500">Items guardados</p>
            </a>

            <a
              href="/cotizaciones"
              className="rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <p className="text-4xl">💼</p>
              <h3 className="mt-4 text-lg font-black">Cotizaciones</h3>
              <p className="mt-2 text-3xl font-black">{cotizaciones.length}</p>
              <p className="mt-1 text-sm text-slate-500">Creadas</p>
            </a>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <div>
                <h3 className="text-xl font-black text-slate-950">
                  Acciones rápidas
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Entra directo a las tareas más comunes.
                </p>
              </div>

              <div className="mt-5 grid gap-3">
                <a
                  href="/cotizaciones"
                  className="rounded-2xl bg-slate-950 p-5 font-black text-white transition hover:-translate-y-1 hover:bg-slate-800"
                >
                  ➕ Crear nueva cotización
                </a>

                <a
                  href="/clientes"
                  className="rounded-2xl bg-cyan-50 p-5 font-black text-cyan-700 transition hover:-translate-y-1 hover:bg-cyan-100"
                >
                  👥 Agregar o revisar clientes
                </a>

                <a
                  href="/productos"
                  className="rounded-2xl bg-emerald-50 p-5 font-black text-emerald-700 transition hover:-translate-y-1 hover:bg-emerald-100"
                >
                  🧾 Agregar productos o servicios
                </a>

                <a
                  href="/empresa"
                  className="rounded-2xl bg-purple-50 p-5 font-black text-purple-700 transition hover:-translate-y-1 hover:bg-purple-100"
                >
                  🏢 Configurar marca y PDF
                </a>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <div>
                <h3 className="text-xl font-black text-slate-950">
                  Seguimiento simple
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Revisa solo lo más importante para no confundirte.
                </p>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() =>
                    setPanelActivo(panelActivo === "pendientes" ? null : "pendientes")
                  }
                  className={`rounded-2xl p-5 text-left transition hover:-translate-y-1 ${
                    panelActivo === "pendientes"
                      ? "bg-amber-400 text-slate-950"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  <p className="text-3xl">📭</p>
                  <h4 className="mt-3 font-black">Pendientes</h4>
                  <p className="mt-2 text-3xl font-black">
                    {cotizacionesPendientes.length}
                  </p>
                  <p className="mt-1 text-xs opacity-80">
                    Borradores, no enviadas o enviadas.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPanelActivo(
                      panelActivo === "seguimientos" ? null : "seguimientos"
                    )
                  }
                  className={`rounded-2xl p-5 text-left transition hover:-translate-y-1 ${
                    panelActivo === "seguimientos"
                      ? "bg-purple-500 text-white"
                      : "bg-purple-50 text-purple-700"
                  }`}
                >
                  <p className="text-3xl">📆</p>
                  <h4 className="mt-3 font-black">Seguimientos</h4>
                  <p className="mt-2 text-3xl font-black">{seguimientos.length}</p>
                  <p className="mt-1 text-xs opacity-80">
                    {seguimientosVencidos.length} vencido(s).
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPanelActivo(panelActivo === "aprobadas" ? null : "aprobadas")
                  }
                  className={`rounded-2xl p-5 text-left transition hover:-translate-y-1 ${
                    panelActivo === "aprobadas"
                      ? "bg-emerald-600 text-white"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  <p className="text-3xl">✅</p>
                  <h4 className="mt-3 font-black">Aprobadas</h4>
                  <p className="mt-2 text-3xl font-black">
                    {cotizacionesAprobadas.length}
                  </p>
                  <p className="mt-1 text-xs opacity-80">
                    ${valorAprobado.toFixed(2)} aprobado.
                  </p>
                </button>
              </div>

              {renderListaPanel()}
            </div>
          </div>

          <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-black">Últimas cotizaciones</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Tus documentos creados más recientemente.
                </p>
              </div>

              <a
                href="/cotizaciones"
                className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Ver todas
              </a>
            </div>

            {ultimasCotizaciones.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
                <p className="text-sm text-slate-500">
                  Aún no tienes cotizaciones guardadas.
                </p>

                <a
                  href="/cotizaciones"
                  className="mt-4 inline-block rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
                >
                  Crear primera cotización
                </a>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {ultimasCotizaciones.map((cotizacion) => {
                  const estado = obtenerEstadoVisual(cotizacion.estado);

                  return (
                    <div
                      key={cotizacion.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                        <div>
                          <p className="font-bold text-slate-950">
                            {cotizacion.cliente.nombre || "Cliente sin nombre"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {cotizacion.numeroCotizacion} ·{" "}
                            {new Date(cotizacion.creadaEn).toLocaleDateString(
                              "es-EC"
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <p className="text-sm font-black text-slate-950">
                            ${cotizacion.total.toFixed(2)}
                          </p>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${estado.clase}`}
                          >
                            {estado.icono} {estado.texto}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
