"use client";

import { useEffect, useState } from "react";

type Cliente = {
  id?: string;
  tipo: "empresa" | "persona";
  nombre: string;
  identificacion: string;
  telefono: string;
  correo: string;
  direccion: string;
  logo: string;
  notas?: string;
  creadoEn?: string;
};

type Toast = {
  mensaje: string;
  tipo: "success" | "error" | "info";
};

type FiltroCliente = "todos" | "listos" | "incompletos";

const clienteInicial: Cliente = {
  tipo: "empresa",
  nombre: "",
  identificacion: "",
  telefono: "",
  correo: "",
  direccion: "",
  logo: "",
  notas: "",
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cliente, setCliente] = useState<Cliente>(clienteInicial);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroCliente>("todos");
  const [toast, setToast] = useState<Toast | null>(null);
  const [clienteAEliminar, setClienteAEliminar] = useState<Cliente | null>(null);
  const [mostrarPanelCliente, setMostrarPanelCliente] = useState(false);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  useEffect(() => {
    const clientesGuardados = localStorage.getItem("cotizafacil-clientes");

    if (clientesGuardados) {
      const clientesParseados = JSON.parse(clientesGuardados);

      const clientesNormalizados = clientesParseados.map(
        (clienteGuardado: Partial<Cliente>) => ({
          id: clienteGuardado.id || crypto.randomUUID(),
          tipo: clienteGuardado.tipo || "empresa",
          nombre: clienteGuardado.nombre || "",
          identificacion: clienteGuardado.identificacion || "",
          telefono: clienteGuardado.telefono || "",
          correo: clienteGuardado.correo || "",
          direccion: clienteGuardado.direccion || "",
          logo: clienteGuardado.logo || "",
          notas: clienteGuardado.notas || "",
          creadoEn: clienteGuardado.creadoEn || new Date().toISOString(),
        })
      );

      setClientes(clientesNormalizados);
      localStorage.setItem(
        "cotizafacil-clientes",
        JSON.stringify(clientesNormalizados)
      );
    }
  }, []);

  function clienteEstaListo(clienteActual: Cliente) {
    return (
      clienteActual.nombre.trim() !== "" &&
      clienteActual.identificacion.trim() !== "" &&
      (clienteActual.telefono.trim() !== "" ||
        clienteActual.correo.trim() !== "")
    );
  }

  function clienteEstaIncompleto(clienteActual: Cliente) {
    return !clienteEstaListo(clienteActual);
  }

  const clientesListos = clientes.filter(clienteEstaListo);
  const clientesIncompletos = clientes.filter(clienteEstaIncompleto);

  const clientesFiltrados = clientes.filter((clienteActual) => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      clienteActual.nombre.toLowerCase().includes(texto) ||
      clienteActual.identificacion.toLowerCase().includes(texto) ||
      clienteActual.telefono.toLowerCase().includes(texto) ||
      clienteActual.correo.toLowerCase().includes(texto);

    const coincideFiltro =
      filtro === "todos" ||
      (filtro === "listos" && clienteEstaListo(clienteActual)) ||
      (filtro === "incompletos" && clienteEstaIncompleto(clienteActual));

    return coincideBusqueda && coincideFiltro;
  });

  function mostrarToast(
    mensaje: string,
    tipo: "success" | "error" | "info" = "info"
  ) {
    setToast({ mensaje, tipo });

    setTimeout(() => {
      setToast(null);
    }, 3500);
  }

  function guardarClientes(nuevosClientes: Cliente[]) {
    setClientes(nuevosClientes);
    localStorage.setItem("cotizafacil-clientes", JSON.stringify(nuevosClientes));
  }

  function manejarCambio(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setCliente({
      ...cliente,
      [name]: value,
    });
  }

  function manejarLogo(event: React.ChangeEvent<HTMLInputElement>) {
    const archivo = event.target.files?.[0];

    if (!archivo) return;

    const pesoMaximo = 4 * 1024 * 1024; // 4 MB

    if (archivo.size > pesoMaximo) {
      mostrarToast(
        "El logo es muy pesado. El tamaño máximo permitido es 4 MB.",
        "error"
      );
      return;
    }

    const lector = new FileReader();

    lector.onloadend = () => {
      setCliente({
        ...cliente,
        logo: lector.result as string,
      });
    };

    lector.readAsDataURL(archivo);
  }

  function validarCliente() {
    if (!cliente.nombre.trim()) {
      mostrarToast("Ingresa el nombre del cliente.", "error");
      return false;
    }

    if (!cliente.identificacion.trim()) {
      mostrarToast("Ingresa el RUC o cédula del cliente.", "error");
      return false;
    }

    return true;
  }

  function guardarCliente() {
    if (!validarCliente()) return;

    if (editandoId) {
      const clientesActualizados = clientes.map((clienteActual) =>
        clienteActual.id === editandoId
          ? {
            ...cliente,
            id: editandoId,
            creadoEn: cliente.creadoEn || clienteActual.creadoEn,
          }
          : clienteActual
      );

      guardarClientes(clientesActualizados);
      cerrarPanelCliente();
      mostrarToast("Cliente actualizado correctamente.", "success");
      return;
    }

    const nuevoCliente: Cliente = {
      ...cliente,
      id: crypto.randomUUID(),
      creadoEn: new Date().toISOString(),
    };

    guardarClientes([nuevoCliente, ...clientes]);
    cerrarPanelCliente();
    mostrarToast("Cliente guardado correctamente.", "success");
  }

  function abrirNuevoCliente() {
    setCliente(clienteInicial);
    setEditandoId(null);
    setMostrarPanelCliente(true);
  }

  function cerrarPanelCliente() {
    setCliente(clienteInicial);
    setEditandoId(null);
    setMostrarPanelCliente(false);
  }

  function editarCliente(clienteActual: Cliente) {
    setCliente(clienteActual);
    setEditandoId(clienteActual.id || null);
    setMostrarPanelCliente(true);
  }

  function confirmarEliminarCliente() {
    if (!clienteAEliminar) return;

    const nuevosClientes = clientes.filter(
      (clienteActual) => clienteActual.id !== clienteAEliminar.id
    );

    guardarClientes(nuevosClientes);
    setClienteAEliminar(null);
    mostrarToast("Cliente eliminado correctamente.", "success");
  }

  function normalizarTelefono(telefono: string) {
    const limpio = telefono.replace(/\D/g, "");

    if (limpio.startsWith("593")) return limpio;
    if (limpio.startsWith("0")) return `593${limpio.slice(1)}`;

    return limpio;
  }

  function abrirWhatsApp(clienteActual: Cliente) {
    const telefono = normalizarTelefono(clienteActual.telefono);

    if (!telefono) {
      mostrarToast("Este cliente no tiene teléfono registrado.", "error");
      return;
    }

    const mensaje = `Hola ${clienteActual.nombre}, te escribo para conversar sobre una cotización.`;

    window.open(
      `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`,
      "_blank"
    );
  }

  function abrirCorreo(clienteActual: Cliente) {
    if (!clienteActual.correo) {
      mostrarToast("Este cliente no tiene correo registrado.", "error");
      return;
    }

    const asunto = "Información comercial";
    const cuerpo = `Hola ${clienteActual.nombre},

Espero que estés muy bien.

Te escribo para compartirte información comercial y dar seguimiento a tu requerimiento.

Saludos.`;

    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        clienteActual.correo
      )}&su=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`,
      "_blank"
    );
  }

  async function copiarDatosCliente(clienteActual: Cliente) {
    const datos = `Cliente: ${clienteActual.nombre}
RUC/Cédula: ${clienteActual.identificacion || "Sin identificación"}
Teléfono: ${clienteActual.telefono || "Sin teléfono"}
Correo: ${clienteActual.correo || "Sin correo"}
Dirección: ${clienteActual.direccion || "Sin dirección"}`;

    try {
      await navigator.clipboard.writeText(datos);
      mostrarToast("Datos del cliente copiados.", "success");
    } catch (error) {
      console.error(error);
      mostrarToast("No se pudieron copiar los datos.", "error");
    }
  }

  function prepararCotizacion(clienteActual: Cliente) {
    try {
      const clienteParaCotizar: Cliente = {
        tipo: clienteActual.tipo || "empresa",
        nombre: clienteActual.nombre || "",
        identificacion: clienteActual.identificacion || "",
        telefono: clienteActual.telefono || "",
        correo: clienteActual.correo || "",
        direccion: clienteActual.direccion || "",
        logo: "",
        notas: clienteActual.notas || "",
        id: clienteActual.id,
        creadoEn: clienteActual.creadoEn,
      };

      localStorage.setItem(
        "cotizafacil-cliente-seleccionado",
        JSON.stringify(clienteParaCotizar)
      );

      mostrarToast("Cliente preparado para cotizar.", "success");

      setTimeout(() => {
        window.location.href = "/cotizaciones";
      }, 500);
    } catch (error) {
      console.error("Error preparando cliente para cotizar:", error);
      mostrarToast(
        "No se pudo preparar el cliente. Intenta quitar logos muy pesados.",
        "error"
      );
    }
  }

  function obtenerEstadoCliente(clienteActual: Cliente) {
    if (clienteEstaListo(clienteActual)) {
      return {
        texto: "Listo para cotizar",
        icono: "✅",
        clase: "bg-emerald-100 text-emerald-700",
      };
    }

    if (!clienteActual.telefono && !clienteActual.correo) {
      return {
        texto: "Sin contacto",
        icono: "⚠️",
        clase: "bg-red-100 text-red-700",
      };
    }

    return {
      texto: "Incompleto",
      icono: "🟡",
      clase: "bg-amber-100 text-amber-700",
    };
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      {toast && (
        <div className="fixed right-5 top-5 z-50">
          <div
            className={`rounded-2xl px-5 py-4 shadow-lg ${toast.tipo === "success"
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
              className="rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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

      {clienteAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <p className="text-sm font-semibold text-red-500">
              🗑️ Eliminar cliente
            </p>

            <h3 className="mt-2 text-2xl font-bold text-slate-950">
              ¿Seguro que deseas eliminarlo?
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Se eliminará el cliente{" "}
              <strong>{clienteAEliminar.nombre}</strong>. Esta acción no se
              puede deshacer.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setClienteAEliminar(null)}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarEliminarCliente}
                className="rounded-xl bg-red-500 px-5 py-3 font-semibold text-white hover:bg-red-600"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarPanelCliente && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60">
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-cyan-600">
                  {editandoId ? "✏️ Editar cliente" : "➕ Nuevo cliente"}
                </p>
                <h3 className="mt-2 text-2xl font-black text-slate-950">
                  {editandoId
                    ? "Actualizar información"
                    : "Registrar cliente"}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Completa los datos básicos para cotizar y contactar rápido.
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarPanelCliente}
                className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-500 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Tipo de cliente
                </label>
                <select
                  name="tipo"
                  value={cliente.tipo}
                  onChange={manejarCambio}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                >
                  <option value="empresa">🏢 Empresa</option>
                  <option value="persona">🙋 Persona</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Nombre o empresa
                </label>
                <input
                  name="nombre"
                  value={cliente.nombre}
                  onChange={manejarCambio}
                  type="text"
                  placeholder="Ej: Comercial Andina"
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  RUC o cédula
                </label>
                <input
                  name="identificacion"
                  value={cliente.identificacion}
                  onChange={manejarCambio}
                  type="text"
                  placeholder="Ej: 0999999999001"
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    name="telefono"
                    value={cliente.telefono}
                    onChange={manejarCambio}
                    type="text"
                    placeholder="Ej: 0999999999"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Correo
                  </label>
                  <input
                    name="correo"
                    value={cliente.correo}
                    onChange={manejarCambio}
                    type="email"
                    placeholder="cliente@empresa.com"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Dirección
                </label>
                <textarea
                  name="direccion"
                  value={cliente.direccion}
                  onChange={manejarCambio}
                  placeholder="Dirección del cliente"
                  className="mt-2 min-h-24 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Notas internas
                </label>
                <textarea
                  name="notas"
                  value={cliente.notas}
                  onChange={manejarCambio}
                  placeholder="Ej: Cliente frecuente, pidió descuento o necesita seguimiento."
                  className="mt-2 min-h-20 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Logo del cliente
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={manejarLogo}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-400"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Tamaño máximo permitido: <strong>4 MB</strong>. Formatos recomendados: PNG o JPG.
                </p>
                {cliente.logo && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-white p-2">
                      <img
                        src={cliente.logo}
                        alt="Logo del cliente"
                        className="max-h-10 max-w-full object-contain"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setCliente({
                          ...cliente,
                          logo: "",
                        })
                      }
                      className="text-xs font-semibold text-red-500 hover:text-red-600"
                    >
                      Quitar logo
                    </button>
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 mt-6 grid gap-3 border-t border-slate-200 bg-white pt-5 md:grid-cols-2">
                <button
                  type="button"
                  onClick={guardarCliente}
                  className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
                >
                  {editandoId ? "Guardar cambios" : "Guardar cliente"}
                </button>

                <button
                  type="button"
                  onClick={cerrarPanelCliente}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex min-h-screen">
        <aside className="hidden w-72 border-r border-slate-200 bg-slate-950 p-6 text-white md:block">
          <h1 className="text-2xl font-bold">CotizaFácil</h1>
          <p className="mt-2 text-sm text-slate-400">
            Gestión de clientes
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
              className="block rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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
              <h2 className="text-3xl font-bold">👥 Clientes</h2>
              <p className="mt-2 text-slate-600">
                Guarda clientes, prepara cotizaciones y contacta rápido.
              </p>
            </div>

            <button
              type="button"
              onClick={abrirNuevoCliente}
              className="rounded-xl bg-slate-950 px-5 py-3 text-center font-semibold text-white hover:bg-slate-800"
            >
              ➕ Nuevo cliente
            </button>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => setFiltro("todos")}
              className={`rounded-3xl border p-5 text-left shadow-sm transition hover:-translate-y-1 ${filtro === "todos"
                ? "border-slate-950 bg-slate-950 text-white"
                : "border-slate-200 bg-white text-slate-950"
                }`}
            >
              <p className="text-4xl">📚</p>
              <h3 className="mt-4 text-xl font-black">Todos</h3>
              <p className="mt-2 text-3xl font-black">{clientes.length}</p>
              <p className="mt-1 text-sm opacity-70">Clientes registrados</p>
            </button>

            <button
              type="button"
              onClick={() => setFiltro("listos")}
              className={`rounded-3xl border p-5 text-left shadow-sm transition hover:-translate-y-1 ${filtro === "listos"
                ? "border-emerald-500 bg-emerald-500 text-white"
                : "border-emerald-200 bg-white text-slate-950"
                }`}
            >
              <p className="text-4xl">✅</p>
              <h3 className="mt-4 text-xl font-black">Listos</h3>
              <p className="mt-2 text-3xl font-black">{clientesListos.length}</p>
              <p className="mt-1 text-sm opacity-70">Pueden cotizar rápido</p>
            </button>

            <button
              type="button"
              onClick={() => setFiltro("incompletos")}
              className={`rounded-3xl border p-5 text-left shadow-sm transition hover:-translate-y-1 ${filtro === "incompletos"
                ? "border-amber-500 bg-amber-400 text-slate-950"
                : "border-amber-200 bg-white text-slate-950"
                }`}
            >
              <p className="text-4xl">⚠️</p>
              <h3 className="mt-4 text-xl font-black">Por completar</h3>
              <p className="mt-2 text-3xl font-black">
                {clientesIncompletos.length}
              </p>
              <p className="mt-1 text-sm opacity-70">Faltan datos clave</p>
            </button>
          </div>

          <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-bold">Lista de clientes</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Busca, edita, contacta o prepara una cotización.
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600">
                {clientesFiltrados.length}/{clientes.length}
              </span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
              <input
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
                type="text"
                placeholder="Buscar por nombre, RUC, teléfono o correo..."
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
              />

              <button
                type="button"
                onClick={abrirNuevoCliente}
                className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
              >
                ➕ Agregar
              </button>
            </div>

            {clientesFiltrados.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <p className="text-sm text-slate-500">
                  No hay clientes que coincidan con tu búsqueda o filtro.
                </p>

                <button
                  type="button"
                  onClick={abrirNuevoCliente}
                  className="mt-4 rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
                >
                  Crear cliente
                </button>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 xl:grid-cols-2">
                {clientesFiltrados.map((clienteActual) => {
                  const estadoCliente = obtenerEstadoCliente(clienteActual);

                  return (
                    <div
                      key={clienteActual.id}
                      className="rounded-3xl border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white p-3">
                          {clienteActual.logo ? (
                            <img
                              src={clienteActual.logo}
                              alt={`Logo de ${clienteActual.nombre}`}
                              className="max-h-14 max-w-full object-contain"
                            />
                          ) : (
                            <span className="text-3xl">
                              {clienteActual.tipo === "empresa" ? "🏢" : "🙋"}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="truncate text-lg font-black text-slate-950">
                              {clienteActual.nombre || "Cliente sin nombre"}
                            </h4>

                            <span
                              className={`rounded-full px-3 py-1 text-[10px] font-bold ${estadoCliente.clase}`}
                            >
                              {estadoCliente.icono} {estadoCliente.texto}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-slate-500">
                            RUC/Cédula:{" "}
                            {clienteActual.identificacion || "Sin datos"}
                          </p>

                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            <button
                              type="button"
                              onClick={() => abrirWhatsApp(clienteActual)}
                              className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              💬 {clienteActual.telefono || "Sin WhatsApp"}
                            </button>

                            <button
                              type="button"
                              onClick={() => abrirCorreo(clienteActual)}
                              className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              ✉️ {clienteActual.correo || "Sin correo"}
                            </button>
                          </div>

                          {clienteActual.direccion && (
                            <p className="mt-3 text-xs text-slate-500">
                              📍 {clienteActual.direccion}
                            </p>
                          )}

                          {clienteActual.notas && (
                            <p className="mt-3 rounded-xl bg-white p-3 text-xs text-slate-500">
                              📝 {clienteActual.notas}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 grid gap-2 sm:grid-cols-4">
                        <button
                          type="button"
                          onClick={() => prepararCotizacion(clienteActual)}
                          className="rounded-xl bg-slate-950 px-3 py-3 text-xs font-semibold text-white hover:bg-slate-800 sm:col-span-2"
                        >
                          💼 Cotizar
                        </button>

                        <button
                          type="button"
                          onClick={() => editarCliente(clienteActual)}
                          className="rounded-xl bg-cyan-50 px-3 py-3 text-xs font-semibold text-cyan-700 hover:bg-cyan-100"
                        >
                          ✏️ Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => setClienteAEliminar(clienteActual)}
                          className="rounded-xl bg-red-100 px-3 py-3 text-xs font-semibold text-red-600 hover:bg-red-200"
                        >
                          🗑️ Eliminar
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => copiarDatosCliente(clienteActual)}
                        className="mt-2 w-full rounded-xl bg-slate-100 px-3 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        📋 Copiar datos del cliente
                      </button>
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
