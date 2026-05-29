"use client";

import { useEffect, useState } from "react";

type Empresa = {
  nombre: string;
  ruc: string;
  telefono: string;
  correo: string;
  direccion: string;
  nota: string;
  logo: string;
  colorMarca?: string;
  sitioWeb?: string;
  hojaMembretada?: string;
};

type Toast = {
  mensaje: string;
  tipo: "success" | "error" | "info";
};

const empresaInicial: Empresa = {
  nombre: "",
  ruc: "",
  telefono: "",
  correo: "",
  direccion: "",
  nota: "",
  logo: "",
  colorMarca: "#22d3ee",
  sitioWeb: "",
  hojaMembretada: "",
};

export default function EmpresaPage() {
  const [empresa, setEmpresa] = useState<Empresa>(empresaInicial);
  const [toast, setToast] = useState<Toast | null>(null);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  useEffect(() => {
    const empresaGuardada = localStorage.getItem("cotizafacil-empresa");

    if (empresaGuardada) {
      const empresaParseada = JSON.parse(empresaGuardada);

      setEmpresa({
        nombre: empresaParseada.nombre || "",
        ruc: empresaParseada.ruc || "",
        telefono: empresaParseada.telefono || "",
        correo: empresaParseada.correo || "",
        direccion: empresaParseada.direccion || "",
        nota: empresaParseada.nota || "",
        logo: empresaParseada.logo || "",
        colorMarca: empresaParseada.colorMarca || "#22d3ee",
        sitioWeb: empresaParseada.sitioWeb || "",
        hojaMembretada: empresaParseada.hojaMembretada || "",
      });
    }
  }, []);

  const datosBasicosCompletos =
    empresa.nombre.trim() !== "" &&
    empresa.ruc.trim() !== "" &&
    (empresa.telefono.trim() !== "" || empresa.correo.trim() !== "");

  const identidadCompleta = empresa.logo.trim() !== "";
  const hojaMembretadaLista = Boolean(empresa.hojaMembretada);

  function mostrarToast(
    mensaje: string,
    tipo: "success" | "error" | "info" = "info"
  ) {
    setToast({ mensaje, tipo });

    setTimeout(() => {
      setToast(null);
    }, 3500);
  }

  function manejarCambio(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setEmpresa({
      ...empresa,
      [name]: value,
    });
  }

  function validarEmpresa() {
    if (!empresa.nombre.trim()) {
      mostrarToast("Ingresa el nombre de tu empresa.", "error");
      return false;
    }

    if (!empresa.ruc.trim()) {
      mostrarToast("Ingresa el RUC o identificación de tu empresa.", "error");
      return false;
    }

    return true;
  }

  function guardarEmpresa() {
    if (!validarEmpresa()) return;

    try {
      localStorage.setItem("cotizafacil-empresa", JSON.stringify(empresa));
      mostrarToast("Datos de empresa guardados correctamente.", "success");
    } catch (error) {
      console.error("Error guardando empresa:", error);
      mostrarToast(
        "No se pudo guardar. Intenta usar imágenes más livianas.",
        "error"
      );
    }
  }

  function limpiarEmpresa() {
    setEmpresa(empresaInicial);
    localStorage.removeItem("cotizafacil-empresa");
    mostrarToast("Datos de empresa limpiados.", "info");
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
      setEmpresa({
        ...empresa,
        logo: lector.result as string,
      });
    };

    lector.readAsDataURL(archivo);
  }

  function manejarHojaMembretada(event: React.ChangeEvent<HTMLInputElement>) {
    const archivo = event.target.files?.[0];

    if (!archivo) return;

    const pesoMaximo = 4 * 1024 * 1024; // 4 MB

    if (archivo.size > pesoMaximo) {
      mostrarToast(
        "La hoja membretada es muy pesada. El tamaño máximo permitido es 4 MB.",
        "error"
      );
      return;
    }

    const lector = new FileReader();

    lector.onloadend = () => {
      setEmpresa({
        ...empresa,
        hojaMembretada: lector.result as string,
      });
    };

    lector.readAsDataURL(archivo);
  }

  function quitarLogo() {
    setEmpresa({
      ...empresa,
      logo: "",
    });

    mostrarToast("Logo retirado. Guarda los cambios para conservarlo.", "info");
  }

  function quitarHojaMembretada() {
    setEmpresa({
      ...empresa,
      hojaMembretada: "",
    });

    mostrarToast(
      "Hoja membretada retirada. Guarda los cambios para conservarlo.",
      "info"
    );
  }

  function estadoClase(completo: boolean) {
    return completo
      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
      : "bg-amber-100 text-amber-700 border-amber-200";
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
              className="rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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
            Configuración de marca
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
              className="block rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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
              <h2 className="text-3xl font-bold">🏢 Mi empresa</h2>
              <p className="mt-2 text-slate-600">
                Configura los datos que aparecerán en tus cotizaciones y PDFs.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={guardarEmpresa}
                className="rounded-xl bg-slate-950 px-5 py-3 text-center font-semibold text-white hover:bg-slate-800"
              >
                💾 Guardar empresa
              </button>

              <a
                href="/cotizaciones"
                className="rounded-xl bg-cyan-400 px-5 py-3 text-center font-semibold text-slate-950 hover:bg-cyan-300"
              >
                💼 Ir a cotizar
              </a>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div
              className={`rounded-3xl border p-5 shadow-sm ${estadoClase(
                datosBasicosCompletos
              )}`}
            >
              <p className="text-4xl">{datosBasicosCompletos ? "✅" : "⚠️"}</p>
              <h3 className="mt-4 text-xl font-black">Datos principales</h3>
              <p className="mt-2 text-sm opacity-80">
                {datosBasicosCompletos
                  ? "Tu información base está lista."
                  : "Agrega nombre, RUC y un contacto."}
              </p>
            </div>

            <div
              className={`rounded-3xl border p-5 shadow-sm ${estadoClase(
                identidadCompleta
              )}`}
            >
              <p className="text-4xl">{identidadCompleta ? "✅" : "⚠️"}</p>
              <h3 className="mt-4 text-xl font-black">Logo</h3>
              <p className="mt-2 text-sm opacity-80">
                {identidadCompleta
                  ? "Tu logo ya se verá en la cotización."
                  : "Sube tu logo para reforzar tu marca."}
              </p>
            </div>

            <div
              className={`rounded-3xl border p-5 shadow-sm ${estadoClase(
                hojaMembretadaLista
              )}`}
            >
              <p className="text-4xl">{hojaMembretadaLista ? "✅" : "📄"}</p>
              <h3 className="mt-4 text-xl font-black">Hoja membretada</h3>
              <p className="mt-2 text-sm opacity-80">
                {hojaMembretadaLista
                  ? "Tu hoja personalizada está cargada."
                  : "Opcional para PDFs más personalizados."}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_0.9fr]">
            <div className="space-y-6">
              <div className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold">1. Datos principales</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Esta información se mostrará en el encabezado del PDF.
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoClase(
                      datosBasicosCompletos
                    )}`}
                  >
                    {datosBasicosCompletos ? "Listo" : "Pendiente"}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      Nombre comercial / Razón social
                    </label>
                    <input
                      name="nombre"
                      value={empresa.nombre}
                      onChange={manejarCambio}
                      type="text"
                      placeholder="Ej: Mental Studio"
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      RUC / Identificación
                    </label>
                    <input
                      name="ruc"
                      value={empresa.ruc}
                      onChange={manejarCambio}
                      type="text"
                      placeholder="Ej: 1799999999001"
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      name="telefono"
                      value={empresa.telefono}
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
                      value={empresa.correo}
                      onChange={manejarCambio}
                      type="email"
                      placeholder="contacto@empresa.com"
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      Sitio web
                    </label>
                    <input
                      name="sitioWeb"
                      value={empresa.sitioWeb}
                      onChange={manejarCambio}
                      type="text"
                      placeholder="www.tuempresa.com"
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      Color de marca
                    </label>
                    <div className="mt-2 flex gap-3">
                      <input
                        name="colorMarca"
                        value={empresa.colorMarca}
                        onChange={manejarCambio}
                        type="color"
                        className="h-12 w-16 rounded-xl border border-slate-300 bg-white p-1"
                      />

                      <input
                        name="colorMarca"
                        value={empresa.colorMarca}
                        onChange={manejarCambio}
                        type="text"
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-slate-700">
                      Dirección
                    </label>
                    <textarea
                      name="direccion"
                      value={empresa.direccion}
                      onChange={manejarCambio}
                      placeholder="Dirección completa de la empresa"
                      className="mt-2 min-h-24 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-slate-700">
                      Nota corta para el PDF
                    </label>
                    <textarea
                      name="nota"
                      value={empresa.nota}
                      onChange={manejarCambio}
                      placeholder="Ej: Gracias por confiar en nosotros."
                      className="mt-2 min-h-20 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold">2. Identidad visual</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Sube el logo que aparecerá en tus cotizaciones.
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoClase(
                      identidadCompleta
                    )}`}
                  >
                    {identidadCompleta ? "Listo" : "Pendiente"}
                  </span>
                </div>

                <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <div className="mx-auto flex h-32 w-56 items-center justify-center overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
                    {empresa.logo ? (
                      <img
                        src={empresa.logo}
                        alt="Logo de empresa"
                        className="max-h-24 max-w-full object-contain"
                      />
                    ) : (
                      <div>
                        <p className="text-5xl">🏢</p>
                        <p className="mt-2 text-sm font-semibold text-slate-500">
                          Sin logo
                        </p>
                      </div>
                    )}
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={manejarLogo}
                    className="mt-5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-400"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Tamaño máximo permitido: <strong>4 MB</strong>. Formatos recomendados: PNG o JPG.
                  </p>
                  {empresa.logo && (
                    <button
                      type="button"
                      onClick={quitarLogo}
                      className="mt-3 text-sm font-semibold text-red-500 hover:text-red-600"
                    >
                      Quitar logo
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold">3. Hoja membretada</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Usa una imagen vertical como fondo de tus cotizaciones PDF.
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${estadoClase(
                      hojaMembretadaLista
                    )}`}
                  >
                    {hojaMembretadaLista ? "Lista" : "Opcional"}
                  </span>
                </div>

                <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <div className="mx-auto flex h-72 w-full max-w-xs items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm">
                    {empresa.hojaMembretada ? (
                      <img
                        src={empresa.hojaMembretada}
                        alt="Hoja membretada"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div>
                        <p className="text-6xl">📄</p>
                        <p className="mt-3 text-sm font-semibold text-slate-500">
                          Sin hoja membretada
                        </p>
                      </div>
                    )}
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={manejarHojaMembretada}
                    className="mt-5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-400"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Tamaño máximo permitido: <strong>4 MB</strong>. Recomendado: imagen vertical tipo A4 en PNG o JPG.
                  </p>
                  {empresa.hojaMembretada && (
                    <button
                      type="button"
                      onClick={quitarHojaMembretada}
                      className="mt-3 text-sm font-semibold text-red-500 hover:text-red-600"
                    >
                      Quitar hoja membretada
                    </button>
                  )}
                </div>

                <div className="mt-5 rounded-2xl bg-cyan-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
                    Recomendación
                  </p>
                  <p className="mt-2 text-sm text-cyan-700">
                    Usa una imagen vertical tipo A4, preferiblemente PNG o JPG
                    liviano. Deja espacios libres donde irá el contenido de la
                    cotización.
                  </p>
                </div>
              </div>

              <div className="sticky bottom-0 z-20 rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur">
                <div className="grid gap-3 md:grid-cols-3">
                  <button
                    type="button"
                    onClick={guardarEmpresa}
                    className="rounded-xl bg-cyan-400 px-5 py-3 font-black text-slate-950 hover:bg-cyan-300"
                  >
                    💾 Guardar cambios
                  </button>

                  <a
                    href="/cotizaciones"
                    className="rounded-xl bg-slate-950 px-5 py-3 text-center font-black text-white hover:bg-slate-800"
                  >
                    💼 Crear cotización
                  </a>

                  <button
                    type="button"
                    onClick={limpiarEmpresa}
                    className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 font-bold text-red-600 hover:bg-red-100"
                  >
                    Limpiar datos
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl bg-slate-950 p-6 text-white shadow-sm">
                <p className="text-sm font-semibold text-cyan-300">
                  Vista previa
                </p>

                <h3 className="mt-2 text-2xl font-black">
                  Así se verá tu información.
                </h3>

                <p className="mt-2 text-sm text-slate-300">
                  Revisa si tus datos están listos antes de crear una
                  cotización.
                </p>

                <div className="mt-6 overflow-hidden rounded-3xl bg-white text-slate-950">
                  <div
                    className="p-5 text-white"
                    style={{
                      backgroundColor: empresa.colorMarca || "#22d3ee",
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-black uppercase tracking-wide opacity-80">
                          Cotización
                        </p>
                        <h4 className="mt-1 text-2xl font-black">COT-0001</h4>
                        <p className="mt-1 text-xs opacity-80">
                          Fecha: {new Date().toISOString().slice(0, 10)}
                        </p>
                      </div>

                      <div className="flex h-16 w-28 items-center justify-center rounded-2xl bg-white p-2">
                        {empresa.logo ? (
                          <img
                            src={empresa.logo}
                            alt="Logo"
                            className="max-h-12 max-w-full object-contain"
                          />
                        ) : (
                          <span className="text-2xl">🏢</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-semibold text-slate-500">
                      Empresa
                    </p>

                    <h4 className="mt-1 text-xl font-black text-slate-950">
                      {empresa.nombre || "Nombre de tu empresa"}
                    </h4>

                    <div className="mt-3 space-y-1 text-sm text-slate-500">
                      <p>RUC: {empresa.ruc || "Sin RUC"}</p>
                      <p>Tel: {empresa.telefono || "Sin teléfono"}</p>
                      <p>Email: {empresa.correo || "Sin correo"}</p>
                      <p>{empresa.direccion || "Sin dirección"}</p>
                      {empresa.sitioWeb && <p>{empresa.sitioWeb}</p>}
                    </div>

                    <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-slate-500">
                        Cliente
                      </p>
                      <p className="mt-1 font-bold">Empresa de ejemplo</p>
                      <p className="mt-1 text-xs text-slate-500">
                        RUC/Cédula · correo · teléfono
                      </p>
                    </div>

                    <div className="mt-5 rounded-2xl bg-slate-950 p-4 text-white">
                      <div className="flex justify-between text-sm">
                        <span>Total</span>
                        <strong>$345.00</strong>
                      </div>
                    </div>

                    {empresa.nota && (
                      <p className="mt-4 rounded-2xl bg-cyan-50 p-3 text-xs text-cyan-700">
                        {empresa.nota}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold">Guía rápida</h3>

                <div className="mt-5 space-y-3">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="font-bold text-slate-950">
                      1. Completa tus datos
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Nombre, RUC y contacto son lo más importante para empezar.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="font-bold text-slate-950">
                      2. Sube tu logo
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Ayuda a que tus cotizaciones se vean más profesionales.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="font-bold text-slate-950">
                      3. Agrega hoja membretada
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Es opcional, pero mejora mucho la presentación del PDF.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
                <h3 className="text-lg font-black text-amber-800">
                  Consejo
                </h3>

                <p className="mt-2 text-sm text-amber-700">
                  Evita imágenes muy pesadas. Si el navegador no guarda los
                  datos, reduce el tamaño del logo o de la hoja membretada.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
