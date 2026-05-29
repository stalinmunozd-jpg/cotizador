"use client";

import { useEffect, useState } from "react";

type Producto = {
  id?: string;
  nombre: string;
  tipo: "producto" | "servicio";
  precio: string;
  iva: string;
  categoria?: string;
  descripcion: string;
  creadoEn?: string;
};

type Toast = {
  mensaje: string;
  tipo: "success" | "error" | "info";
};

type FiltroProducto = "todos" | "producto" | "servicio" | "sin_precio";

const productoInicial: Producto = {
  nombre: "",
  tipo: "servicio",
  precio: "",
  iva: "15",
  categoria: "",
  descripcion: "",
};

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [producto, setProducto] = useState<Producto>(productoInicial);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [mostrarPanelProducto, setMostrarPanelProducto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroProducto>("todos");
  const [toast, setToast] = useState<Toast | null>(null);
  const [productoAEliminar, setProductoAEliminar] = useState<Producto | null>(
    null
  );
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  useEffect(() => {
    const productosGuardados = localStorage.getItem("cotizafacil-productos");

    if (productosGuardados) {
      const productosParseados = JSON.parse(productosGuardados);

      const productosNormalizados = productosParseados.map(
        (productoGuardado: Partial<Producto>) => ({
          id: productoGuardado.id || crypto.randomUUID(),
          nombre: productoGuardado.nombre || "",
          tipo: productoGuardado.tipo || "servicio",
          precio: productoGuardado.precio || "",
          iva: productoGuardado.iva || "15",
          categoria: productoGuardado.categoria || "",
          descripcion: productoGuardado.descripcion || "",
          creadoEn: productoGuardado.creadoEn || new Date().toISOString(),
        })
      );

      setProductos(productosNormalizados);
      localStorage.setItem(
        "cotizafacil-productos",
        JSON.stringify(productosNormalizados)
      );
    }
  }, []);

  function productoEstaListo(productoActual: Producto) {
    return (
      productoActual.nombre.trim() !== "" && Number(productoActual.precio) > 0
    );
  }

  function productoSinPrecio(productoActual: Producto) {
    return !productoActual.precio || Number(productoActual.precio) <= 0;
  }

  const productosListos = productos.filter(productoEstaListo);

  const productosSinPrecio = productos.filter(productoSinPrecio);

  const totalProductos = productos.filter(
    (productoActual) => productoActual.tipo === "producto"
  ).length;

  const totalServicios = productos.filter(
    (productoActual) => productoActual.tipo === "servicio"
  ).length;

  const productosFiltrados = productos.filter((productoActual) => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      productoActual.nombre.toLowerCase().includes(texto) ||
      productoActual.descripcion.toLowerCase().includes(texto) ||
      (productoActual.categoria || "").toLowerCase().includes(texto);

    const coincideFiltro =
      filtro === "todos" ||
      productoActual.tipo === filtro ||
      (filtro === "sin_precio" && productoSinPrecio(productoActual));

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

  function guardarProductos(nuevosProductos: Producto[]) {
    setProductos(nuevosProductos);
    localStorage.setItem(
      "cotizafacil-productos",
      JSON.stringify(nuevosProductos)
    );
  }

  function manejarCambio(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setProducto({
      ...producto,
      [name]: value,
    });
  }

  function validarProducto() {
    if (!producto.nombre.trim()) {
      mostrarToast("Ingresa el nombre del producto o servicio.", "error");
      return false;
    }

    if (!producto.precio || Number(producto.precio) < 0) {
      mostrarToast("Ingresa un precio válido.", "error");
      return false;
    }

    return true;
  }

  function guardarProducto() {
    if (!validarProducto()) return;

    if (editandoId) {
      const productosActualizados = productos.map((productoActual) =>
        productoActual.id === editandoId
          ? {
              ...producto,
              id: editandoId,
              creadoEn: producto.creadoEn || productoActual.creadoEn,
            }
          : productoActual
      );

      guardarProductos(productosActualizados);
      cerrarPanelProducto();
      mostrarToast("Producto o servicio actualizado correctamente.", "success");
      return;
    }

    const nuevoProducto: Producto = {
      ...producto,
      id: crypto.randomUUID(),
      creadoEn: new Date().toISOString(),
    };

    guardarProductos([nuevoProducto, ...productos]);
    cerrarPanelProducto();
    mostrarToast("Producto o servicio guardado correctamente.", "success");
  }

  function abrirNuevoProducto() {
    setProducto(productoInicial);
    setEditandoId(null);
    setMostrarPanelProducto(true);
  }

  function cerrarPanelProducto() {
    setProducto(productoInicial);
    setEditandoId(null);
    setMostrarPanelProducto(false);
  }

  function editarProducto(productoActual: Producto) {
    setProducto(productoActual);
    setEditandoId(productoActual.id || null);
    setMostrarPanelProducto(true);
  }

  function confirmarEliminarProducto() {
    if (!productoAEliminar) return;

    const nuevosProductos = productos.filter(
      (productoActual) => productoActual.id !== productoAEliminar.id
    );

    guardarProductos(nuevosProductos);
    setProductoAEliminar(null);
    mostrarToast("Producto eliminado correctamente.", "success");
  }

  function obtenerEstadoProducto(productoActual: Producto) {
    if (productoEstaListo(productoActual)) {
      return {
        texto: "Listo para cotizar",
        icono: "✅",
        clase: "bg-emerald-100 text-emerald-700",
      };
    }

    return {
      texto: "Sin precio",
      icono: "⚠️",
      clase: "bg-amber-100 text-amber-700",
    };
  }

  async function copiarDatosProducto(productoActual: Producto) {
    const datos = `${
      productoActual.tipo === "producto" ? "Producto" : "Servicio"
    }: ${productoActual.nombre}
Precio: $${Number(productoActual.precio || 0).toFixed(2)}
IVA: ${productoActual.iva || "0"}%
Categoría: ${productoActual.categoria || "Sin categoría"}
Descripción: ${productoActual.descripcion || "Sin descripción"}`;

    try {
      await navigator.clipboard.writeText(datos);
      mostrarToast("Datos copiados correctamente.", "success");
    } catch (error) {
      console.error(error);
      mostrarToast("No se pudieron copiar los datos.", "error");
    }
  }

  function usarEnCotizacion(productoActual: Producto) {
    try {
      localStorage.setItem(
        "cotizafacil-producto-seleccionado",
        JSON.stringify(productoActual)
      );

      mostrarToast("Producto preparado para cotizar.", "success");

      setTimeout(() => {
        window.location.href = "/cotizaciones";
      }, 500);
    } catch (error) {
      console.error("Error preparando producto:", error);
      mostrarToast("No se pudo preparar el producto para cotizar.", "error");
    }
  }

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
              className="rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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

      {productoAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <p className="text-sm font-semibold text-red-500">
              🗑️ Eliminar producto o servicio
            </p>

            <h3 className="mt-2 text-2xl font-bold text-slate-950">
              ¿Seguro que deseas eliminarlo?
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Se eliminará <strong>{productoAEliminar.nombre}</strong>. Esta
              acción no se puede deshacer.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setProductoAEliminar(null)}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarEliminarProducto}
                className="rounded-xl bg-red-500 px-5 py-3 font-semibold text-white hover:bg-red-600"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarPanelProducto && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60">
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-cyan-600">
                  {editandoId
                    ? "✏️ Editar producto o servicio"
                    : "➕ Nuevo producto o servicio"}
                </p>

                <h3 className="mt-2 text-2xl font-black text-slate-950">
                  {editandoId
                    ? "Actualizar información"
                    : "Registrar item para cotizar"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Crea tu catálogo para agregar productos o servicios más rápido
                  a tus cotizaciones.
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarPanelProducto}
                className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-500 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Tipo
                </label>
                <select
                  name="tipo"
                  value={producto.tipo}
                  onChange={manejarCambio}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                >
                  <option value="producto">📦 Producto</option>
                  <option value="servicio">🛠️ Servicio</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Nombre
                </label>
                <input
                  name="nombre"
                  value={producto.nombre}
                  onChange={manejarCambio}
                  type="text"
                  placeholder="Ej: Diseño de landing page"
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Precio
                  </label>
                  <input
                    name="precio"
                    value={producto.precio}
                    onChange={manejarCambio}
                    type="number"
                    placeholder="Ej: 200"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    IVA
                  </label>
                  <select
                    name="iva"
                    value={producto.iva}
                    onChange={manejarCambio}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                  >
                    <option value="0">IVA 0%</option>
                    <option value="8">IVA 8%</option>
                    <option value="12">IVA 12%</option>
                    <option value="15">IVA 15%</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Categoría
                </label>
                <input
                  name="categoria"
                  value={producto.categoria}
                  onChange={manejarCambio}
                  type="text"
                  placeholder="Ej: Marketing, Diseño, Producto físico"
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Descripción
                </label>
                <textarea
                  name="descripcion"
                  value={producto.descripcion}
                  onChange={manejarCambio}
                  placeholder="Describe qué incluye este producto o servicio."
                  className="mt-2 min-h-28 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div className="sticky bottom-0 mt-6 grid gap-3 border-t border-slate-200 bg-white pt-5 md:grid-cols-2">
                <button
                  type="button"
                  onClick={guardarProducto}
                  className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
                >
                  {editandoId ? "Guardar cambios" : "Guardar item"}
                </button>

                <button
                  type="button"
                  onClick={cerrarPanelProducto}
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
          <p className="mt-2 text-sm text-slate-400">Catálogo comercial</p>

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
              className="block rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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
              <h2 className="text-3xl font-bold">🧾 Productos / Servicios</h2>
              <p className="mt-2 text-slate-600">
                Guarda tu catálogo y usa tus productos o servicios en
                cotizaciones.
              </p>
            </div>

            <button
              type="button"
              onClick={abrirNuevoProducto}
              className="rounded-xl bg-slate-950 px-5 py-3 text-center font-semibold text-white hover:bg-slate-800"
            >
              ➕ Nuevo item
            </button>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <button
              type="button"
              onClick={() => setFiltro("todos")}
              className={`rounded-3xl border p-5 text-left shadow-sm transition hover:-translate-y-1 ${
                filtro === "todos"
                  ? "border-slate-950 bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-950"
              }`}
            >
              <p className="text-4xl">📚</p>
              <h3 className="mt-4 text-xl font-black">Todos</h3>
              <p className="mt-2 text-3xl font-black">{productos.length}</p>
              <p className="mt-1 text-sm opacity-70">Items registrados</p>
            </button>

            <button
              type="button"
              onClick={() => setFiltro("producto")}
              className={`rounded-3xl border p-5 text-left shadow-sm transition hover:-translate-y-1 ${
                filtro === "producto"
                  ? "border-cyan-400 bg-cyan-400 text-slate-950"
                  : "border-cyan-200 bg-white text-slate-950"
              }`}
            >
              <p className="text-4xl">📦</p>
              <h3 className="mt-4 text-xl font-black">Productos</h3>
              <p className="mt-2 text-3xl font-black">{totalProductos}</p>
              <p className="mt-1 text-sm opacity-70">Bienes físicos</p>
            </button>

            <button
              type="button"
              onClick={() => setFiltro("servicio")}
              className={`rounded-3xl border p-5 text-left shadow-sm transition hover:-translate-y-1 ${
                filtro === "servicio"
                  ? "border-purple-500 bg-purple-500 text-white"
                  : "border-purple-200 bg-white text-slate-950"
              }`}
            >
              <p className="text-4xl">🛠️</p>
              <h3 className="mt-4 text-xl font-black">Servicios</h3>
              <p className="mt-2 text-3xl font-black">{totalServicios}</p>
              <p className="mt-1 text-sm opacity-70">Trabajos o asesorías</p>
            </button>

            <button
              type="button"
              onClick={() => setFiltro("sin_precio")}
              className={`rounded-3xl border p-5 text-left shadow-sm transition hover:-translate-y-1 ${
                filtro === "sin_precio"
                  ? "border-amber-500 bg-amber-400 text-slate-950"
                  : "border-amber-200 bg-white text-slate-950"
              }`}
            >
              <p className="text-4xl">⚠️</p>
              <h3 className="mt-4 text-xl font-black">Sin precio</h3>
              <p className="mt-2 text-3xl font-black">
                {productosSinPrecio.length}
              </p>
              <p className="mt-1 text-sm opacity-70">Faltan valores</p>
            </button>
          </div>

          <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-bold">Catálogo registrado</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Busca, edita o usa un item en una cotización.
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600">
                {productosFiltrados.length}/{productos.length}
              </span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
              <input
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
                type="text"
                placeholder="Buscar por nombre, categoría o descripción..."
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
              />

              <button
                type="button"
                onClick={abrirNuevoProducto}
                className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
              >
                ➕ Agregar
              </button>
            </div>

            {productosFiltrados.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <p className="text-sm text-slate-500">
                  No hay productos o servicios que coincidan con tu búsqueda.
                </p>

                <button
                  type="button"
                  onClick={abrirNuevoProducto}
                  className="mt-4 rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
                >
                  Crear item
                </button>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 xl:grid-cols-2">
                {productosFiltrados.map((productoActual) => {
                  const estadoProducto = obtenerEstadoProducto(productoActual);

                  return (
                    <div
                      key={productoActual.id}
                      className={`rounded-3xl border bg-slate-50 p-5 transition hover:-translate-y-1 hover:shadow-md ${
                        productoSinPrecio(productoActual)
                          ? "border-amber-200"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white p-3">
                          <span className="text-4xl">
                            {productoActual.tipo === "producto" ? "📦" : "🛠️"}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="truncate text-lg font-black text-slate-950">
                              {productoActual.nombre || "Item sin nombre"}
                            </h4>

                            <span
                              className={`rounded-full px-3 py-1 text-[10px] font-bold ${estadoProducto.clase}`}
                            >
                              {estadoProducto.icono} {estadoProducto.texto}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-slate-500">
                            {productoActual.tipo === "producto"
                              ? "📦 Producto"
                              : "🛠️ Servicio"}
                            {productoActual.categoria
                              ? ` · ${productoActual.categoria}`
                              : ""}
                          </p>

                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            <div className="rounded-xl bg-white p-3">
                              <p className="text-xs font-semibold text-slate-500">
                                Precio
                              </p>
                              <p className="mt-1 text-lg font-black text-slate-950">
                                ${Number(productoActual.precio || 0).toFixed(2)}
                              </p>
                            </div>

                            <div className="rounded-xl bg-white p-3">
                              <p className="text-xs font-semibold text-slate-500">
                                IVA
                              </p>
                              <p className="mt-1 text-lg font-black text-slate-950">
                                {productoActual.iva || "0"}%
                              </p>
                            </div>
                          </div>

                          {productoActual.descripcion && (
                            <p className="mt-3 text-xs text-slate-500">
                              📝 {productoActual.descripcion}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 grid gap-2 sm:grid-cols-4">
                        <button
                          type="button"
                          onClick={() => usarEnCotizacion(productoActual)}
                          className="rounded-xl bg-slate-950 px-3 py-3 text-xs font-semibold text-white hover:bg-slate-800 sm:col-span-2"
                        >
                          💼 Usar en cotización
                        </button>

                        <button
                          type="button"
                          onClick={() => editarProducto(productoActual)}
                          className="rounded-xl bg-cyan-50 px-3 py-3 text-xs font-semibold text-cyan-700 hover:bg-cyan-100"
                        >
                          ✏️ Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => setProductoAEliminar(productoActual)}
                          className="rounded-xl bg-red-100 px-3 py-3 text-xs font-semibold text-red-600 hover:bg-red-200"
                        >
                          🗑️ Eliminar
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => copiarDatosProducto(productoActual)}
                        className="mt-2 w-full rounded-xl bg-slate-100 px-3 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        📋 Copiar datos del item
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
