"use client";

import { useEffect, useState } from "react";

type ItemCotizacion = {
  descripcion: string;
  cantidad: number;
  precio: number;
};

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

type Cliente = {
  id?: string;
  tipo?: "empresa" | "persona";
  nombre: string;
  identificacion: string;
  telefono: string;
  correo: string;
  direccion: string;
  logo: string;
  notas?: string;
  creadoEn?: string;
};

type Producto = {
  id?: string;
  nombre: string;
  tipo: string;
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

type EstadoCotizacion =
  | "borrador"
  | "vista_previa"
  | "enviada"
  | "aprobada"
  | "rechazada"
  | "vencida";

type CambioCotizacion = {
  fecha: string;
  accion: string;
  detalle: string;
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
  cambios?: CambioCotizacion[];
};

type PlanUsuario = "gratis" | "premium" | "pro";

const DIAS_PRUEBA_PREMIUM = 14;
const LIMITE_PREMIUM = 40;
const LIMITE_PRO = 100;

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

const condicionesPredeterminadas =
  "Cotización válida por 15 días.\n\nPara iniciar el trabajo se requiere el ___% de anticipo y el ___% restante al finalizar el proyecto.\n\nLos tiempos de entrega empiezan desde la aprobación de la cotización y la confirmación del anticipo.\n\nCambios adicionales al alcance inicial pueden generar costos extra.\n\nLos tiempos de entrega pueden variar dependiendo de la disponibilidad de materiales, aprobación del cliente, cambios solicitados o factores externos al proceso.\n\nUna vez entregados y revisados los productos o servicios, no se aceptan cambios ni devoluciones, salvo acuerdos previamente establecidos.";

export default function CotizacionesPage() {
  const [toast, setToast] = useState<Toast | null>(null);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const [planUsuario, setPlanUsuario] = useState<PlanUsuario>("gratis");
  const [fechaInicioPrueba, setFechaInicioPrueba] = useState("");

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState("");
  const [clienteManual, setClienteManual] = useState<Cliente>(clienteInicial);

  const [productos, setProductos] = useState<Producto[]>([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState("");

  const [fecha, setFecha] = useState("");
  const [numeroCotizacion, setNumeroCotizacion] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [notasInternas, setNotasInternas] = useState("");
  const [fechaSeguimiento, setFechaSeguimiento] = useState("");
  const [porcentajeIva, setPorcentajeIva] = useState(15);
  const [mostrarPreview, setMostrarPreview] = useState(false);
  const [mostrarModalEnvio, setMostrarModalEnvio] = useState(false);

  const [abrirCotizacionesGuardadas, setAbrirCotizacionesGuardadas] =
    useState(true);
  const [abrirVistaPrevia, setAbrirVistaPrevia] = useState(false);

  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [condiciones, setCondiciones] = useState(condicionesPredeterminadas);
  const [editandoCondiciones, setEditandoCondiciones] = useState(false);

  const [cotizacionActualId, setCotizacionActualId] = useState<string | null>(
    null,
  );
  const [cotizacionOrigenEdicion, setCotizacionOrigenEdicion] =
    useState<CotizacionGuardada | null>(null);
  const [cotizacionAEliminar, setCotizacionAEliminar] =
    useState<CotizacionGuardada | null>(null);

  const [filtroCotizaciones, setFiltroCotizaciones] = useState<
    "todas" | "pendientes" | "enviada" | "aprobada"
  >("todas");
  const [busquedaCotizacion, setBusquedaCotizacion] = useState("");

  const [item, setItem] = useState<ItemCotizacion>({
    descripcion: "",
    cantidad: 1,
    precio: 0,
  });
  const [items, setItems] = useState<ItemCotizacion[]>([]);
  const [cotizacionesGuardadas, setCotizacionesGuardadas] = useState<
    CotizacionGuardada[]
  >([]);

  const clienteActual =
    clienteSeleccionado !== ""
      ? clientes[Number(clienteSeleccionado)]
      : clienteManual;

  const subtotal = items.reduce(
    (total, itemActual) => total + itemActual.cantidad * itemActual.precio,
    0,
  );
  const iva = subtotal * (porcentajeIva / 100);
  const total = subtotal + iva;

  const diasUsadosPrueba = fechaInicioPrueba
    ? Math.floor(
      (new Date().getTime() - new Date(fechaInicioPrueba).getTime()) /
      (1000 * 60 * 60 * 24),
    )
    : 0;

  const diasRestantesPrueba = Math.max(
    DIAS_PRUEBA_PREMIUM - diasUsadosPrueba,
    0,
  );

  const pruebaPremiumActiva =
    planUsuario === "gratis" && diasRestantesPrueba > 0;
  const puedeCrearCotizaciones =
    (planUsuario === "premium" || planUsuario === "pro" || pruebaPremiumActiva);
  const cotizacionesBloqueadas = !puedeCrearCotizaciones;
  const accesoCotizaciones = puedeCrearCotizaciones;
  const funcionesPremiumActivas =
    (planUsuario === "premium" || planUsuario === "pro" || pruebaPremiumActiva);
  const mostrarMarcaAgua = !funcionesPremiumActivas;
  const usarHojaMembretada =
    funcionesPremiumActivas && Boolean(empresa?.hojaMembretada);

  const clienteCompleto = clienteActual.nombre.trim().length > 0;
  const productosCompletos = items.length > 0;
  const fechaCompleta = fecha.trim().length > 0;
  const numeroCompleto = numeroCotizacion.trim().length > 0;

  const cotizacionActualGuardada = cotizacionesGuardadas.find(
    (cotizacion) => cotizacion.id === cotizacionActualId,
  );

  const estadoActualCotizacion =
    cotizacionActualGuardada?.estado ||
    (mostrarPreview ? "vista_previa" : "borrador");

  const cotizacionLista =
    clienteCompleto && productosCompletos && fechaCompleta && numeroCompleto;

  const cotizacionesFiltradas = cotizacionesGuardadas.filter((cotizacion) => {
    const estadosPendientes: EstadoCotizacion[] = [
      "borrador",
      "vista_previa",
      "vencida",
    ];

    const coincideFiltro =
      filtroCotizaciones === "todas" ||
      (filtroCotizaciones === "pendientes" &&
        estadosPendientes.includes(cotizacion.estado)) ||
      cotizacion.estado === filtroCotizaciones;

    const textoBusqueda = busquedaCotizacion.toLowerCase();

    const coincideBusqueda =
      cotizacion.cliente.nombre.toLowerCase().includes(textoBusqueda) ||
      cotizacion.numeroCotizacion.toLowerCase().includes(textoBusqueda);

    return coincideFiltro && coincideBusqueda;
  });

  const inicioMesActual = new Date();
  inicioMesActual.setDate(1);
  inicioMesActual.setHours(0, 0, 0, 0);

  const cotizacionesDelMes = cotizacionesGuardadas.filter(
    (cotizacion) => new Date(cotizacion.creadaEn).getTime() >= inicioMesActual.getTime(),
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
    0,
  );

  const limiteMensualAlcanzado =
    limiteCotizaciones > 0 && cotizacionesDelMes >= limiteCotizaciones;

  const puedeCrearPorLimite =
    planUsuario === "gratis" && !pruebaPremiumActiva
      ? false
      : limiteCotizaciones === 0
        ? false
        : !limiteMensualAlcanzado || Boolean(cotizacionActualId);



  useEffect(() => {
    const planGuardado = localStorage.getItem("cotizafacil-plan");
    const fechaPruebaGuardada = localStorage.getItem(
      "cotizafacil-fecha-inicio-prueba",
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

    const condicionesGuardadas = localStorage.getItem(
      "cotizafacil-condiciones",
    );

    if (condicionesGuardadas) {
      setCondiciones(condicionesGuardadas);
    }

    const empresaGuardada = localStorage.getItem("cotizafacil-empresa");

    if (empresaGuardada) {
      setEmpresa(JSON.parse(empresaGuardada));
    }

    const clientesGuardados = localStorage.getItem("cotizafacil-clientes");

    if (clientesGuardados) {
      setClientes(JSON.parse(clientesGuardados));
    }

    const clientePreseleccionado = localStorage.getItem(
      "cotizafacil-cliente-seleccionado",
    );

    if (clientePreseleccionado) {
      const clienteDesdeClientes = JSON.parse(clientePreseleccionado);
      setClienteSeleccionado("");
      setClienteManual(clienteDesdeClientes);
      localStorage.removeItem("cotizafacil-cliente-seleccionado");
    }

    const productosGuardados = localStorage.getItem("cotizafacil-productos");

    if (productosGuardados) {
      setProductos(JSON.parse(productosGuardados));
    }

    const productoPreseleccionado = localStorage.getItem(
      "cotizafacil-producto-seleccionado",
    );

    if (productoPreseleccionado) {
      const productoDesdeCatalogo = JSON.parse(productoPreseleccionado);

      const nuevoItem: ItemCotizacion = {
        descripcion:
          productoDesdeCatalogo.descripcion?.trim() ||
          productoDesdeCatalogo.nombre ||
          "",
        cantidad: 1,
        precio: Number(productoDesdeCatalogo.precio || 0),
      };

      setItems([nuevoItem]);
      setItem({
        descripcion: "",
        cantidad: 1,
        precio: 0,
      });
      setProductoSeleccionado("");

      localStorage.removeItem("cotizafacil-producto-seleccionado");
      mostrarToast("Producto agregado automáticamente a la cotización.", "success");
    }

    const cotizacionesStorage = localStorage.getItem(
      "cotizafacil-cotizaciones",
    );

    if (cotizacionesStorage) {
      const cotizaciones = JSON.parse(cotizacionesStorage);
      setCotizacionesGuardadas(cotizaciones);
      setNumeroCotizacion(generarNumeroSecuencial(cotizaciones));
    } else {
      setNumeroCotizacion("COT-0001");
    }

    setFecha(obtenerFechaHoy());
  }, []);

  function obtenerFechaHoy() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }

  function generarNumeroSecuencial(cotizaciones: CotizacionGuardada[]) {
    if (cotizaciones.length === 0) return "COT-0001";

    const numeros = cotizaciones
      .map((cotizacion) => {
        const numero = cotizacion.numeroCotizacion.replace(/\D/g, "");
        return Number(numero);
      })
      .filter((numero) => !Number.isNaN(numero));

    const ultimoNumero = numeros.length > 0 ? Math.max(...numeros) : 0;
    const siguiente = ultimoNumero + 1;

    return `COT-${String(siguiente).padStart(4, "0")}`;
  }

  function obtenerEstadoCotizacion(estado: EstadoCotizacion) {
    if (estado === "aprobada") {
      return {
        texto: "Aprobada",
        icono: "✅",
        badge: "bg-emerald-600 text-white",
        botonActivo: "bg-emerald-600 text-white",
        botonInactivo: "bg-emerald-100 text-emerald-300",
      };
    }

    if (estado === "rechazada") {
      return {
        texto: "Rechazada",
        icono: "⚫",
        badge: "bg-slate-800 text-white",
        botonActivo: "bg-slate-800 text-white",
        botonInactivo: "bg-slate-200 text-slate-400",
      };
    }

    if (estado === "vencida") {
      return {
        texto: "Vencida",
        icono: "⏳",
        badge: "bg-orange-500 text-white",
        botonActivo: "bg-orange-500 text-white",
        botonInactivo: "bg-orange-100 text-orange-300",
      };
    }

    if (estado === "enviada") {
      return {
        texto: "Enviada",
        icono: "🟢",
        badge: "bg-emerald-100 text-emerald-700",
        botonActivo: "bg-emerald-500 text-white",
        botonInactivo: "bg-emerald-100 text-emerald-300",
      };
    }

    if (estado === "vista_previa") {
      return {
        texto: "No enviada",
        icono: "🟡",
        badge: "bg-amber-100 text-amber-700",
        botonActivo: "bg-amber-400 text-slate-950",
        botonInactivo: "bg-amber-100 text-amber-300",
      };
    }

    return {
      texto: "Borrador",
      icono: "🔴",
      badge: "bg-red-100 text-red-700",
      botonActivo: "bg-red-500 text-white",
      botonInactivo: "bg-red-100 text-red-300",
    };
  }

  function mostrarToast(
    mensaje: string,
    tipo: "success" | "error" | "info" = "info",
  ) {
    setToast({ mensaje, tipo });

    setTimeout(() => {
      setToast(null);
    }, 3500);
  }

  function limpiarTexto(texto: string) {
    return texto
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function textoConSaltos(texto: string) {
    return limpiarTexto(texto).replace(/\n/g, "<br />");
  }

  function textoBotonPremium(texto: string) {
    return cotizacionesBloqueadas ? `🔒 ${texto}` : texto;
  }

  function claseBotonPremium(claseOriginal: string) {
    return cotizacionesBloqueadas
      ? `${claseOriginal} opacity-70 ring-2 ring-red-200`
      : claseOriginal;
  }

  function validarAccesoCotizaciones() {
    if (!puedeCrearCotizaciones) {
      mostrarToast(
        "Tu prueba terminó. Activa un plan para seguir creando cotizaciones.",
        "error",
      );

      setTimeout(() => {
        window.location.href = "/planes";
      }, 1200);

      return false;
    }

    if (!puedeCrearPorLimite) {
      mostrarToast(
        `Llegaste al límite mensual de ${limiteCotizaciones} cotizaciones. Cambia de plan o espera el próximo mes.`,
        "error",
      );

      setTimeout(() => {
        window.location.href = "/planes";
      }, 1500);

      return false;
    }

    return true;
  }

  function validarCotizacion() {
    if (!clienteActual.nombre.trim()) {
      mostrarToast("Por favor selecciona o ingresa un cliente.", "error");
      return false;
    }

    if (items.length === 0) {
      mostrarToast("Agrega al menos un producto o servicio.", "error");
      return false;
    }

    if (!fecha) {
      mostrarToast("Por favor selecciona una fecha.", "error");
      return false;
    }

    if (!numeroCotizacion.trim()) {
      mostrarToast("Por favor ingresa el número de cotización.", "error");
      return false;
    }

    return true;
  }

  function manejarClienteManual(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    setClienteManual({ ...clienteManual, [name]: value });
  }

  function guardarClienteDesdeCotizacion() {
    if (!clienteManual.nombre.trim()) {
      mostrarToast("Por favor ingresa el nombre del cliente.", "error");
      return;
    }

    const nuevoCliente: Cliente = {
      ...clienteManual,
      id: clienteManual.id || crypto.randomUUID(),
      creadoEn: clienteManual.creadoEn || new Date().toISOString(),
    };

    const nuevosClientes = [...clientes, nuevoCliente];
    setClientes(nuevosClientes);
    localStorage.setItem(
      "cotizafacil-clientes",
      JSON.stringify(nuevosClientes),
    );
    setClienteSeleccionado(String(nuevosClientes.length - 1));
    mostrarToast("Cliente guardado y seleccionado correctamente.", "success");
  }

  function seleccionarProductoRegistrado(valor: string) {
    setProductoSeleccionado(valor);

    if (valor === "") {
      setItem({ descripcion: "", cantidad: 1, precio: 0 });
      return;
    }

    const producto = productos[Number(valor)];

    setItem({
      descripcion: producto.nombre,
      cantidad: 1,
      precio: Number(producto.precio),
    });
  }

  function guardarCondiciones() {
    localStorage.setItem("cotizafacil-condiciones", condiciones);
    setEditandoCondiciones(false);
    mostrarToast("Condiciones guardadas correctamente.", "success");
  }

  function restaurarCondiciones() {
    setCondiciones(condicionesPredeterminadas);
    localStorage.setItem("cotizafacil-condiciones", condicionesPredeterminadas);
    setEditandoCondiciones(false);
    mostrarToast("Condiciones base restauradas.", "info");
  }

  function agregarItem() {
    if (!item.descripcion.trim()) {
      mostrarToast(
        "Por favor ingresa la descripción del producto o servicio.",
        "error",
      );
      return;
    }

    if (item.cantidad <= 0) {
      mostrarToast("La cantidad debe ser mayor a 0.", "error");
      return;
    }

    if (item.precio <= 0) {
      mostrarToast("El precio debe ser mayor a 0.", "error");
      return;
    }

    setItems([...items, item]);
    setItem({ descripcion: "", cantidad: 1, precio: 0 });
    setProductoSeleccionado("");
    mostrarToast("Ítem agregado a la cotización.", "success");
  }

  function eliminarItem(index: number) {
    const nuevosItems = items.filter((_, i) => i !== index);
    setItems(nuevosItems);

    if (nuevosItems.length === 0) setMostrarPreview(false);
    mostrarToast("Ítem eliminado.", "info");
  }

  function construirCotizacion(estado: EstadoCotizacion): CotizacionGuardada {
    const clienteSinLogo: Cliente = {
      nombre: clienteActual.nombre,
      identificacion: clienteActual.identificacion,
      telefono: clienteActual.telefono,
      correo: clienteActual.correo,
      direccion: clienteActual.direccion,
      logo: "",
      tipo: clienteActual.tipo || "empresa",
    };

    const cambiosBase: CambioCotizacion[] = cotizacionOrigenEdicion
      ? [
        ...(cotizacionOrigenEdicion.cambios || []),
        {
          fecha: new Date().toISOString(),
          accion: "Edición",
          detalle: `Se creó una nueva versión a partir de ${cotizacionOrigenEdicion.numeroCotizacion}.`,
        },
      ]
      : [
        {
          fecha: new Date().toISOString(),
          accion: "Creación",
          detalle: "Cotización creada por primera vez.",
        },
      ];

    return {
      id: cotizacionActualId || crypto.randomUUID(),
      numeroCotizacion: numeroCotizacion || "COT-0001",
      fecha: fecha || obtenerFechaHoy(),
      cliente: clienteSinLogo,
      items,
      porcentajeIva,
      subtotal,
      iva,
      total,
      observaciones,
      condiciones,
      notasInternas,
      fechaSeguimiento,
      estado,
      creadaEn: new Date().toISOString(),
      cotizacionOrigen: cotizacionOrigenEdicion?.numeroCotizacion,
      cambios: cambiosBase,
    };
  }

  function guardarCotizacionConEstado(
    estado: EstadoCotizacion,
    mensaje = "Cotización guardada correctamente.",
  ) {
    if (!validarAccesoCotizaciones()) return null;
    if (!validarCotizacion()) return null;

    const cotizacion = construirCotizacion(estado);

    const existe = cotizacionesGuardadas.some(
      (itemGuardado) => itemGuardado.id === cotizacion.id,
    );

    const nuevasCotizaciones = existe
      ? cotizacionesGuardadas.map((itemGuardado) =>
        itemGuardado.id === cotizacion.id ? cotizacion : itemGuardado,
      )
      : [cotizacion, ...cotizacionesGuardadas];

    try {
      localStorage.setItem(
        "cotizafacil-cotizaciones",
        JSON.stringify(nuevasCotizaciones),
      );

      setCotizacionesGuardadas(nuevasCotizaciones);
      setCotizacionActualId(cotizacion.id);
      setCotizacionOrigenEdicion(null);
      mostrarToast(mensaje, "success");

      return cotizacion;
    } catch (error) {
      console.error("Error guardando cotización:", error);
      mostrarToast(
        "No hay espacio suficiente para guardar. Borra cotizaciones antiguas o elimina logos pesados.",
        "error",
      );

      return null;
    }
  }

  function guardarCotizacion() {
    guardarCotizacionConEstado("borrador");
  }

  function activarVistaPrevia() {
    if (!validarAccesoCotizaciones()) return;
    if (!validarCotizacion()) return;

    setMostrarPreview(true);
    setAbrirVistaPrevia(true);
    setAbrirCotizacionesGuardadas(false);

    guardarCotizacionConEstado(
      "vista_previa",
      "Vista previa lista. La cotización quedó como no enviada.",
    );
  }

  function actualizarEstadoCotizacion(
    id: string,
    nuevoEstado: EstadoCotizacion,
  ) {
    const cotizacionesActualizadas = cotizacionesGuardadas.map((cotizacion) =>
      cotizacion.id === id
        ? {
          ...cotizacion,
          estado: nuevoEstado,
          cambios: [
            ...(cotizacion.cambios || []),
            {
              fecha: new Date().toISOString(),
              accion: "Cambio de estado",
              detalle: `Estado actualizado a ${nuevoEstado}.`,
            },
          ],
        }
        : cotizacion,
    );

    setCotizacionesGuardadas(cotizacionesActualizadas);
    localStorage.setItem(
      "cotizafacil-cotizaciones",
      JSON.stringify(cotizacionesActualizadas),
    );
    mostrarToast("Estado actualizado correctamente.", "success");
  }

  function cargarCotizacionGuardada(cotizacion: CotizacionGuardada) {
    setClienteSeleccionado("");
    setClienteManual(cotizacion.cliente);
    setItems(cotizacion.items);
    setFecha(cotizacion.fecha);
    setNumeroCotizacion(cotizacion.numeroCotizacion);
    setObservaciones(cotizacion.observaciones);
    setNotasInternas(cotizacion.notasInternas || "");
    setFechaSeguimiento(cotizacion.fechaSeguimiento || "");
    setPorcentajeIva(cotizacion.porcentajeIva);
    setCondiciones(cotizacion.condiciones);
    setCotizacionActualId(cotizacion.id);
    setCotizacionOrigenEdicion(null);
    setMostrarPreview(true);
    setAbrirVistaPrevia(true);
    setAbrirCotizacionesGuardadas(false);
    mostrarToast("Cotización cargada correctamente.", "success");
  }

  function editarCotizacionGuardada(cotizacion: CotizacionGuardada) {
    const nuevoNumero = generarNumeroSecuencial(cotizacionesGuardadas);

    setClienteSeleccionado("");
    setClienteManual(cotizacion.cliente);
    setItems(cotizacion.items);
    setFecha(obtenerFechaHoy());
    setNumeroCotizacion(nuevoNumero);
    setObservaciones(
      cotizacion.observaciones
        ? `${cotizacion.observaciones}\n\nEditada desde ${cotizacion.numeroCotizacion}`
        : `Editada desde ${cotizacion.numeroCotizacion}`,
    );
    setNotasInternas(cotizacion.notasInternas || "");
    setFechaSeguimiento(cotizacion.fechaSeguimiento || "");
    setPorcentajeIva(cotizacion.porcentajeIva);
    setCondiciones(cotizacion.condiciones);
    setCotizacionActualId(null);
    setCotizacionOrigenEdicion(cotizacion);
    setMostrarPreview(false);
    setAbrirVistaPrevia(false);
    mostrarToast(
      `Cotización cargada para editar. Nuevo secuencial: ${nuevoNumero}`,
      "info",
    );
  }

  function duplicarCotizacionGuardada(cotizacion: CotizacionGuardada) {
    const nuevoNumero = generarNumeroSecuencial(cotizacionesGuardadas);

    setClienteSeleccionado("");
    setClienteManual(cotizacion.cliente);
    setItems(cotizacion.items);
    setFecha(obtenerFechaHoy());
    setNumeroCotizacion(nuevoNumero);
    setObservaciones(cotizacion.observaciones || "");
    setNotasInternas(cotizacion.notasInternas || "");
    setFechaSeguimiento(cotizacion.fechaSeguimiento || "");
    setPorcentajeIva(cotizacion.porcentajeIva);
    setCondiciones(cotizacion.condiciones);
    setCotizacionActualId(null);
    setCotizacionOrigenEdicion(cotizacion);
    setMostrarPreview(false);
    setAbrirVistaPrevia(false);
    mostrarToast(
      `Cotización duplicada con nuevo número: ${nuevoNumero}`,
      "success",
    );
  }

  function eliminarCotizacionGuardada(cotizacion: CotizacionGuardada) {
    setCotizacionAEliminar(cotizacion);
  }

  function confirmarEliminarCotizacion() {
    if (!cotizacionAEliminar) return;

    const nuevasCotizaciones = cotizacionesGuardadas.filter(
      (cotizacion) => cotizacion.id !== cotizacionAEliminar.id,
    );

    localStorage.setItem(
      "cotizafacil-cotizaciones",
      JSON.stringify(nuevasCotizaciones),
    );

    setCotizacionesGuardadas(nuevasCotizaciones);
    setCotizacionAEliminar(null);
    mostrarToast("Cotización eliminada correctamente.", "success");
  }

  function crearMensajeWhatsApp() {
    return `Hola ${clienteActual.nombre}, te comparto la cotización ${numeroCotizacion} por un total de $${total.toFixed(
      2,
    )}. Quedo atento a tus comentarios.`;
  }

  async function copiarMensajeWhatsApp() {
    if (!validarAccesoCotizaciones()) return;
    if (!validarCotizacion()) return;

    const mensaje = crearMensajeWhatsApp();

    try {
      await navigator.clipboard.writeText(mensaje);
      mostrarToast("Mensaje copiado para WhatsApp.", "success");
    } catch (error) {
      console.error("Error copiando mensaje:", error);
      mostrarToast("No se pudo copiar el mensaje.", "error");
    }
  }

  function crearHtmlCotizacion(cotizacion?: CotizacionGuardada) {
    const data = cotizacion || construirCotizacion("vista_previa");

    const filasItems = data.items
      .map(
        (itemActual) => `
          <tr>
            <td style="padding: 7px 8px; border-bottom: 1px solid #e2e8f0;">
              ${limpiarTexto(itemActual.descripcion)}
            </td>
            <td style="padding: 7px 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">
              ${itemActual.cantidad}
            </td>
            <td style="padding: 7px 8px; border-bottom: 1px solid #e2e8f0; text-align: right;">
              $${itemActual.precio.toFixed(2)}
            </td>
            <td style="padding: 7px 8px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 700;">
              $${(itemActual.cantidad * itemActual.precio).toFixed(2)}
            </td>
          </tr>
        `,
      )
      .join("");

    return `
      <div style="width: 210mm; min-height: 297mm; background: #ffffff; color: #0f172a; font-family: Arial, sans-serif; padding: 11mm; box-sizing: border-box; position: relative; overflow: hidden;">
        ${usarHojaMembretada
        ? `
              <img
                src="${empresa?.hojaMembretada}"
                style="position: absolute; inset: 0; width: 210mm; height: 297mm; object-fit: cover; z-index: 0;"
              />
              <div style="position: absolute; inset: 0; background: rgba(255,255,255,0.08); z-index: 1;"></div>
            `
        : ""
      }

        ${mostrarMarcaAgua
        ? `
              <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0.045; pointer-events: none; z-index: 3;">
                <div style="transform: rotate(-25deg); font-size: 44px; font-weight: 900; color: #0f172a;">
                  Creado con CotizaFácil
                </div>
              </div>
            `
        : ""
      }

        <div style="position: relative; z-index: 2;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom: 14px;">
            <div>
              <p style="margin: 0; font-size: 10px; font-weight: 700; color: #0891b2; text-transform: uppercase; letter-spacing: 1px;">Cotización</p>
              <h1 style="margin: 5px 0 0; font-size: 27px; color: #020617;">${limpiarTexto(
        data.numeroCotizacion,
      )}</h1>
              <p style="margin: 5px 0 0; font-size: 11px; color: #64748b;">Fecha: ${limpiarTexto(
        data.fecha,
      )}</p>
            </div>

            <div style="text-align: right; max-width: 255px;">
              ${empresa?.logo
        ? `<img src="${empresa.logo}" style="max-height: 48px; max-width: 130px; object-fit: contain; margin-bottom: 6px;" />`
        : ""
      }
              <h2 style="margin: 0; font-size: 16px; color: #020617;">${limpiarTexto(
        empresa?.nombre || "Nombre de la empresa",
      )}</h2>
              <p style="margin: 4px 0 0; font-size: 10px; color: #64748b; line-height: 1.35;">
                RUC: ${limpiarTexto(empresa?.ruc || "Sin RUC")}<br />
                Tel: ${limpiarTexto(empresa?.telefono || "Sin teléfono")}<br />
                Email: ${limpiarTexto(empresa?.correo || "Sin correo")}<br />
                ${textoConSaltos(empresa?.direccion || "Sin dirección")}
              </p>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 18px; margin-top: 16px;">
            <div>
              <p style="margin: 0; font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">Cliente</p>
              <div style="display: flex; gap: 10px; margin-top: 8px; align-items: flex-start;">
                <div>
                  <h3 style="margin: 0; font-size: 15px; color: #020617;">${limpiarTexto(
        data.cliente.nombre || "Cliente no especificado",
      )}</h3>
                  <p style="margin: 5px 0 0; font-size: 10px; color: #64748b; line-height: 1.35;">
                    RUC/Cédula: ${limpiarTexto(
        data.cliente.identificacion || "Sin identificación",
      )}<br />
                    Tel: ${limpiarTexto(data.cliente.telefono || "Sin teléfono")}<br />
                    Email: ${limpiarTexto(data.cliente.correo || "Sin correo")}<br />
                    ${textoConSaltos(data.cliente.direccion || "Sin dirección")}
                  </p>
                </div>
              </div>
            </div>

            <div style="background: #f8fafc; border-radius: 12px; padding: 12px; font-size: 10px; color: #334155;">
              <p style="margin: 0;"><strong>N.º:</strong> ${limpiarTexto(
        data.numeroCotizacion,
      )}</p>
              <p style="margin: 6px 0 0;"><strong>Fecha:</strong> ${limpiarTexto(
        data.fecha,
      )}</p>
              <p style="margin: 6px 0 0;"><strong>IVA:</strong> ${data.porcentajeIva
      }%</p>
            </div>
          </div>

          <div style="margin-top: 20px;">
            <h3 style="margin: 0; font-size: 14px; color: #020617;">Detalle de productos o servicios</h3>
            <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10px;">
              <thead>
                <tr style="background: #020617; color: #ffffff;">
                  <th style="padding: 8px; text-align: left;">Descripción</th>
                  <th style="padding: 8px; text-align: center;">Cantidad</th>
                  <th style="padding: 8px; text-align: right;">Precio unitario</th>
                  <th style="padding: 8px; text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>${filasItems}</tbody>
            </table>
          </div>

          <div style="display: flex; justify-content: flex-end; margin-top: 16px;">
            <div style="width: 240px; background: #f8fafc; border-radius: 12px; padding: 13px;">
              <div style="display: flex; justify-content: space-between; font-size: 11px;">
                <span style="color: #64748b;">Subtotal</span>
                <strong>$${data.subtotal.toFixed(2)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 11px; margin-top: 7px;">
                <span style="color: #64748b;">IVA ${data.porcentajeIva}%</span>
                <strong>$${data.iva.toFixed(2)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 15px; margin-top: 10px; padding-top: 10px; border-top: 1px solid #e2e8f0;">
                <strong>Total</strong>
                <strong>$${data.total.toFixed(2)}</strong>
              </div>
            </div>
          </div>

          <div style="margin-top: 18px; padding-top: 14px; border-top: 1px solid #e2e8f0;">
            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 10px;">
              <p style="margin: 0; font-size: 9px; font-weight: 700; color: #92400e; text-transform: uppercase; letter-spacing: 1px;">Observaciones</p>
              <p style="margin: 6px 0 0; font-size: 9px; color: #78350f; line-height: 1.35;">${textoConSaltos(
        data.observaciones ||
        "No se han agregado observaciones para esta cotización.",
      )}</p>
            </div>

            <div style="margin-top: 12px;">
              <p style="margin: 0; font-size: 9px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px;">Condiciones generales</p>
              <p style="margin: 6px 0 0; font-size: 9px; color: #475569; line-height: 1.32;">${textoConSaltos(
        data.condiciones ||
        "No se han agregado condiciones generales para esta cotización.",
      )}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  async function generarPDF(cotizacion?: CotizacionGuardada) {
    try {
      if (!cotizacion && !validarAccesoCotizaciones()) return;
      if (!cotizacion && !validarCotizacion()) return;

      mostrarToast("Generando PDF...", "info");

      // @ts-ignore
      const html2pdfModule = await import("html2pdf.js");
      const html2pdf = (html2pdfModule as any).default || html2pdfModule;

      const contenedorPDF = document.createElement("div");
      contenedorPDF.innerHTML = crearHtmlCotizacion(cotizacion);
      document.body.appendChild(contenedorPDF);

      const data = cotizacion || construirCotizacion("vista_previa");

      const opciones = {
        margin: 0,
        filename: `${data.numeroCotizacion || "cotizacion"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
        },
      };

      await html2pdf().set(opciones).from(contenedorPDF).save();
      document.body.removeChild(contenedorPDF);
      mostrarToast("PDF generado correctamente.", "success");
    } catch (error) {
      console.error("Error generando PDF:", error);
      mostrarToast("Ocurrió un error al generar el PDF.", "error");
    }
  }

  function imprimirCotizacionActual() {
    if (!validarAccesoCotizaciones()) return;
    if (!validarCotizacion()) return;

    const cotizacion = guardarCotizacionConEstado(
      "vista_previa",
      "Cotización preparada para imprimir.",
    );

    if (!cotizacion) return;

    const ventanaImpresion = window.open("", "_blank");

    if (!ventanaImpresion) {
      mostrarToast("El navegador bloqueó la ventana de impresión.", "error");
      return;
    }

    ventanaImpresion.document.write(`
      <html>
        <head><title>Imprimir ${cotizacion.numeroCotizacion}</title></head>
        <body style="margin: 0; background: #ffffff;">
          ${crearHtmlCotizacion(cotizacion)}
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);

    ventanaImpresion.document.close();
  }

  function abrirCotizacionEnNuevaPestana(cotizacion: CotizacionGuardada) {
    const nuevaVentana = window.open("", "_blank");

    if (!nuevaVentana) {
      mostrarToast("El navegador bloqueó la nueva pestaña.", "error");
      return;
    }

    nuevaVentana.document.write(`
      <html>
        <head><title>${cotizacion.numeroCotizacion}</title></head>
        <body style="margin: 0; background: #f1f5f9;">
          <div style="transform: scale(0.92); transform-origin: top center;">
            ${crearHtmlCotizacion(cotizacion)}
          </div>
        </body>
      </html>
    `);

    nuevaVentana.document.close();
  }

  function abrirModalEnvio() {
    if (!validarAccesoCotizaciones()) return;
    if (!validarCotizacion()) return;
    setMostrarModalEnvio(true);
  }

  function normalizarTelefono(telefono: string) {
    const limpio = telefono.replace(/\D/g, "");
    if (limpio.startsWith("593")) return limpio;
    if (limpio.startsWith("0")) return `593${limpio.slice(1)}`;
    return limpio;
  }

  function enviarPorWhatsApp() {
    if (!validarAccesoCotizaciones()) return;
    if (!validarCotizacion()) return;

    const cotizacion = guardarCotizacionConEstado(
      "enviada",
      "Cotización marcada como enviada por WhatsApp.",
    );

    if (!cotizacion) return;

    const telefono = normalizarTelefono(clienteActual.telefono);

    if (!telefono) {
      mostrarToast("El cliente no tiene teléfono registrado.", "error");
      return;
    }

    const mensaje = crearMensajeWhatsApp();
    window.open(
      `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`,
      "_blank",
    );
    setMostrarModalEnvio(false);
  }

  function enviarPorCorreo() {
    if (!validarAccesoCotizaciones()) return;
    if (!validarCotizacion()) return;

    const cotizacion = guardarCotizacionConEstado(
      "enviada",
      "Cotización marcada como enviada por correo.",
    );

    if (!cotizacion) return;

    if (!clienteActual.correo) {
      mostrarToast("El cliente no tiene correo registrado.", "error");
      return;
    }

    const asunto = `Cotización ${numeroCotizacion}`;
    const cuerpo = `Hola ${clienteActual.nombre},

Te comparto la cotización ${numeroCotizacion}.

Subtotal: $${subtotal.toFixed(2)}
IVA ${porcentajeIva}%: $${iva.toFixed(2)}
Total: $${total.toFixed(2)}

Saludos.`;

    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        clienteActual.correo,
      )}&su=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`,
      "_blank",
    );

    setMostrarModalEnvio(false);
  }

  function nuevaCotizacion() {
    setItems([]);
    setClienteSeleccionado("");
    setClienteManual(clienteInicial);
    setFecha(obtenerFechaHoy());
    setNumeroCotizacion(generarNumeroSecuencial(cotizacionesGuardadas));
    setObservaciones("");
    setNotasInternas("");
    setFechaSeguimiento("");
    setMostrarPreview(false);
    setAbrirVistaPrevia(false);
    setAbrirCotizacionesGuardadas(true);
    setProductoSeleccionado("");
    setCotizacionActualId(null);
    setCotizacionOrigenEdicion(null);
    setItem({ descripcion: "", cantidad: 1, precio: 0 });
    mostrarToast("Nueva cotización lista.", "info");
  }

  function renderBotonesEstado(cotizacion: CotizacionGuardada) {
    function botonEstado(value: EstadoCotizacion, label: string, icon: string) {
      const estadoInfo = obtenerEstadoCotizacion(value);
      const activo = cotizacion.estado === value;

      return (
        <button
          key={value}
          type="button"
          onClick={() => actualizarEstadoCotizacion(cotizacion.id, value)}
          className={`rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${activo ? estadoInfo.botonActivo : estadoInfo.botonInactivo
            }`}
          title={`Marcar como ${label}`}
        >
          <span className="mr-1">{icon}</span>
          {label}
        </button>
      );
    }

    return (
      <div className="mt-4 rounded-2xl bg-white p-3">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Cambiar estado
        </p>
        <div className="grid grid-cols-2 gap-2">
          {botonEstado("borrador", "Borrador", "🔴")}
          {botonEstado("vista_previa", "No enviada", "🟡")}
          {botonEstado("enviada", "Enviada", "🟢")}
          {botonEstado("aprobada", "Aprobada", "✅")}
          {botonEstado("rechazada", "Rechazada", "⚫")}
          {botonEstado("vencida", "Vencida", "⏳")}
        </div>
      </div>
    );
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

      {mostrarModalEnvio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-cyan-600">
                  📤 Enviar cotización
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-950">
                  Elige un canal
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Al enviar, la cotización se marcará automáticamente como
                  enviada.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMostrarModalEnvio(false)}
                className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-500 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 grid gap-3">
              <button
                type="button"
                onClick={enviarPorWhatsApp}
                className="rounded-2xl bg-emerald-500 px-5 py-4 text-left font-semibold text-white hover:bg-emerald-600"
              >
                💬 Enviar por WhatsApp Web
              </button>

              <button
                type="button"
                onClick={enviarPorCorreo}
                className="rounded-2xl bg-red-500 px-5 py-4 text-left font-semibold text-white hover:bg-red-600"
              >
                ✉️ Enviar por Gmail
              </button>
            </div>
          </div>
        </div>
      )}

      {cotizacionAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <p className="text-sm font-semibold text-red-500">
              🗑️ Eliminar cotización
            </p>
            <h3 className="mt-2 text-2xl font-bold text-slate-950">
              ¿Seguro que deseas eliminarla?
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Esta acción no se puede deshacer. Se eliminará la cotización{" "}
              <strong>{cotizacionAEliminar.numeroCotizacion}</strong> de{" "}
              <strong>{cotizacionAEliminar.cliente.nombre}</strong>.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCotizacionAEliminar(null)}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarEliminarCotizacion}
                className="rounded-xl bg-red-500 px-5 py-3 font-semibold text-white hover:bg-red-600"
              >
                Eliminar
              </button>
            </div>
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
              className="rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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
          <p className="mt-2 text-sm text-slate-400">Panel de cotizaciones</p>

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
              className="block rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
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
              <h2 className="text-3xl font-bold">💼 Cotizaciones</h2>
              <p className="mt-2 text-slate-600">
                Crea cotizaciones profesionales en minutos y envíalas de forma sencilla.
              </p>
            </div>
            <button
              type="button"
              onClick={nuevaCotizacion}
              className={claseBotonPremium(
                "rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800",
              )}
            >
              ➕ {textoBotonPremium("Nueva cotización")}
            </button>
          </div>

          <div
            className={`mt-8 rounded-3xl border p-5 shadow-sm ${planUsuario === "premium"
                ? "border-emerald-200 bg-emerald-50"
                : pruebaPremiumActiva
                  ? "border-cyan-200 bg-cyan-50"
                  : "border-red-200 bg-red-50"
              }`}
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p
                  className={`text-sm font-semibold ${planUsuario === "premium"
                      ? "text-emerald-700"
                      : pruebaPremiumActiva
                        ? "text-cyan-700"
                        : "text-red-700"
                    }`}
                >
                  {planUsuario === "pro"
                    ? "🏆 Plan Pro Empresarial activo"
                    : planUsuario === "premium"
                    ? "⭐ Plan Premium activo"
                    : pruebaPremiumActiva
                      ? "🎁 Prueba Premium activa"
                      : "⚠️ Prueba Premium terminada"}
                </p>

                <h3 className="mt-2 text-xl font-black text-slate-950">
                  {planUsuario === "pro"
                    ? "Puedes crear hasta 100 cotizaciones al mes."
                    : planUsuario === "premium"
                    ? "Puedes crear hasta 40 cotizaciones al mes."
                    : pruebaPremiumActiva
                      ? `Te quedan ${diasRestantesPrueba} día(s) para usar todas las funciones.`
                      : "Activa Premium para seguir creando cotizaciones."}
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  {planUsuario === "pro"
                    ? "Tu cuenta tiene acceso empresarial con mayor capacidad mensual."
                    : planUsuario === "premium"
                    ? "Tu cuenta tiene acceso completo al flujo de cotizaciones."
                    : pruebaPremiumActiva
                      ? "Durante la prueba puedes guardar, enviar, imprimir y generar PDF."
                      : "Puedes seguir registrando clientes, productos y empresa, pero las cotizaciones están bloqueadas."}
                </p>
              </div>

              <a
                href="/planes"
                className={`rounded-xl px-5 py-3 text-center font-semibold ${planUsuario === "pro"
                    ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                    : planUsuario === "premium"
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : pruebaPremiumActiva
                      ? "bg-cyan-400 text-slate-950 hover:bg-cyan-300"
                      : "bg-red-600 text-white hover:bg-red-700"
                  }`}
              >
                {planUsuario === "pro"
                  ? "Plan Pro activo"
                  : planUsuario === "premium"
                  ? "Ver plan"
                  : pruebaPremiumActiva
                    ? "Ver prueba"
                    : "Activar Premium"}
              </a>
            </div>
          </div>


          {accesoCotizaciones && (
            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Uso mensual de cotizaciones
                  </p>
                  <h3 className="mt-2 text-xl font-black text-slate-950">
                    {cotizacionesDelMes}/{limiteCotizaciones} cotizaciones usadas este mes
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {cotizacionesRestantesMes > 0
                      ? `Te quedan ${cotizacionesRestantesMes} cotización(es) disponibles este mes.`
                      : "Llegaste al límite mensual de tu plan."}
                  </p>
                </div>

                <a
                  href="/planes"
                  className={`rounded-xl px-5 py-3 text-center font-semibold ${
                    limiteMensualAlcanzado
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {limiteMensualAlcanzado ? "Cambiar plan" : "Ver planes"}
                </a>
              </div>

              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${
                    limiteMensualAlcanzado ? "bg-red-500" : "bg-cyan-400"
                  }`}
                  style={{
                    width: `${Math.min(
                      (cotizacionesDelMes / Math.max(limiteCotizaciones, 1)) * 100,
                      100,
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}

          {cotizacionesBloqueadas && (
            <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-sm font-semibold text-red-700">
                    🔒 Cotizaciones bloqueadas
                  </p>
                  <h3 className="mt-2 text-xl font-black text-slate-950">
                    Tu prueba Premium terminó.
                  </h3>
                  <p className="mt-1 text-sm text-red-700">
                    Puedes seguir registrando clientes, productos y datos de
                    empresa, pero para crear, enviar, imprimir o descargar
                    cotizaciones necesitas activar Premium.
                  </p>
                </div>
                <a
                  href="/planes"
                  className="rounded-xl bg-red-600 px-5 py-3 text-center font-semibold text-white hover:bg-red-700"
                >
                  Activar Premium
                </a>
              </div>
            </div>
          )}

          <div className="mt-8 grid gap-6 xl:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm xl:col-span-2">
              <h3 className="text-xl font-bold">📝 Crear nueva cotización</h3>
              <p className="mt-2 text-sm text-slate-500">
                Completa los datos, agrega productos y revisa antes de enviar.
              </p>

              {cotizacionOrigenEdicion && (
                <div className="mt-5 rounded-2xl border border-cyan-200 bg-cyan-50 p-4">
                  <p className="text-sm font-semibold text-cyan-800">
                    ✏️ Estás editando o duplicando una cotización anterior
                  </p>
                  <p className="mt-1 text-xs text-cyan-700">
                    Origen: {cotizacionOrigenEdicion.numeroCotizacion}. Esta
                    versión se guardará con un nuevo secuencial.
                  </p>
                </div>
              )}

              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <h4 className="text-base font-bold text-slate-950">
                      🚦 Estado de la cotización actual
                    </h4>
                    <p className="mt-1 text-sm text-slate-500">
                      Revisa rápidamente qué falta antes de enviar.
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-bold ${cotizacionLista
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                      }`}
                  >
                    {cotizacionLista
                      ? "Lista para enviar"
                      : "Pendiente por completar"}
                  </span>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-4">
                  <div
                    className={`rounded-2xl border p-4 ${clienteCompleto
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-red-200 bg-red-50"
                      }`}
                  >
                    <p className="text-sm font-bold">
                      {clienteCompleto ? "✅" : "🔴"} Cliente
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {clienteCompleto
                        ? clienteActual.nombre
                        : "Falta seleccionar cliente"}
                    </p>
                  </div>

                  <div
                    className={`rounded-2xl border p-4 ${productosCompletos
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-red-200 bg-red-50"
                      }`}
                  >
                    <p className="text-sm font-bold">
                      {productosCompletos ? "✅" : "🔴"} Productos
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {items.length} ítem{items.length === 1 ? "" : "s"}{" "}
                      agregado
                      {items.length === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div
                    className={`rounded-2xl border p-4 ${
                      mostrarPreview
                        ? "border-cyan-200 bg-cyan-50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <p className="text-sm font-bold">
                      {mostrarPreview ? "👁️ Vista previa lista" : "⚪ Vista previa pendiente"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {mostrarPreview
                        ? "Ya puedes revisar cómo se verá antes de guardar o enviar."
                        : "Presiona Revisar para ver la cotización antes de enviarla."}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-950 bg-slate-950 p-4 text-white">
                    <p className="text-xs font-black uppercase tracking-wide text-cyan-300">
                      Total actual
                    </p>
                    <p className="mt-2 text-2xl font-black">
                      ${total.toFixed(2)}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      {obtenerEstadoCotizacion(estadoActualCotizacion).icono}{" "}
                      {obtenerEstadoCotizacion(estadoActualCotizacion).texto}
                    </p>
                  </div>
                </div>
              </div>

              <form className="mt-6 space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <h4 className="font-bold">👤 Datos del cliente</h4>
                  <p className="mt-1 text-sm text-slate-500">
                    Selecciona un cliente guardado o registra uno solo para esta cotización.
                  </p>

                  <div className="mt-5">
                    <label className="text-sm font-medium text-slate-700">
                      Cliente registrado
                    </label>
                    <select
                      value={clienteSeleccionado}
                      onChange={(event) =>
                        setClienteSeleccionado(event.target.value)
                      }
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                    >
                      <option value="">Ingresar cliente manualmente</option>
                      {clientes.map((cliente, index) => (
                        <option key={cliente.id || index} value={index}>
                          {cliente.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {clienteSeleccionado === "" ? (
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      <input
                        name="nombre"
                        value={clienteManual.nombre}
                        onChange={manejarClienteManual}
                        type="text"
                        placeholder="Nombre o empresa"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                      />
                      <input
                        name="identificacion"
                        value={clienteManual.identificacion}
                        onChange={manejarClienteManual}
                        type="text"
                        placeholder="RUC o cédula"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                      />
                      <input
                        name="telefono"
                        value={clienteManual.telefono}
                        onChange={manejarClienteManual}
                        type="text"
                        placeholder="Teléfono / WhatsApp"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                      />
                      <input
                        name="correo"
                        value={clienteManual.correo}
                        onChange={manejarClienteManual}
                        type="email"
                        placeholder="Correo"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                      />
                      <textarea
                        name="direccion"
                        value={clienteManual.direccion}
                        onChange={manejarClienteManual}
                        placeholder="Dirección"
                        className="min-h-24 rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400 md:col-span-2"
                      />
                      <button
                        type="button"
                        onClick={guardarClienteDesdeCotizacion}
                        className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100 md:col-span-2"
                      >
                        💾 Guardar este cliente
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
                      <h4 className="text-xl font-bold text-slate-950">
                        {clienteActual.nombre}
                      </h4>
                      <p className="mt-1 text-sm text-slate-500">
                        RUC/Cédula:{" "}
                        {clienteActual.identificacion || "Sin identificación"}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Tel: {clienteActual.telefono || "Sin teléfono"}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Email: {clienteActual.correo || "Sin correo"}
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm text-slate-500">
                        {clienteActual.direccion || "Sin dirección"}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      📅 Fecha
                    </label>
                    <input
                      type="date"
                      value={fecha}
                      onChange={(event) => setFecha(event.target.value)}
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      🔢 Número de cotización
                    </label>
                    <input
                      type="text"
                      value={numeroCotizacion}
                      onChange={(event) =>
                        setNumeroCotizacion(event.target.value)
                      }
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      🧮 IVA
                    </label>
                    <select
                      value={porcentajeIva}
                      onChange={(event) =>
                        setPorcentajeIva(Number(event.target.value))
                      }
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                    >
                      <option value={0}>IVA 0%</option>
                      <option value={8}>IVA 8%</option>
                      <option value={12}>IVA 12%</option>
                      <option value={15}>IVA 15%</option>
                    </select>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <h4 className="font-bold">🧾 Producto o servicio</h4>
                  <p className="mt-1 text-sm text-slate-500">
                    Selecciona un item guardado o ingresa uno manualmente.
                  </p>

                  <select
                    value={productoSeleccionado}
                    onChange={(event) =>
                      seleccionarProductoRegistrado(event.target.value)
                    }
                    className="mt-5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                  >
                    <option value="">Ingresar producto manualmente</option>
                    {productos.map((producto, index) => (
                      <option key={producto.id || index} value={index}>
                        {producto.nombre} - $
                        {Number(producto.precio).toFixed(2)}
                      </option>
                    ))}
                  </select>

                  <div className="mt-5 grid gap-4 md:grid-cols-4">
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-slate-700">
                        Descripción del producto o servicio
                      </label>
                      <input
                        type="text"
                        value={item.descripcion}
                        onChange={(event) =>
                          setItem({ ...item, descripcion: event.target.value })
                        }
                        placeholder="Ej: Diseño de landing page"
                        className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700">
                        Cantidad
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.cantidad}
                        onChange={(event) =>
                          setItem({
                            ...item,
                            cantidad: Number(event.target.value),
                          })
                        }
                        placeholder="Ej: 1"
                        className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700">
                        Precio unitario
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.precio}
                        onChange={(event) =>
                          setItem({ ...item, precio: Number(event.target.value) })
                        }
                        placeholder="Ej: 200"
                        className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={agregarItem}
                    className="mt-5 rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
                  >
                    ➕ Agregar ítem
                  </button>

                  {items.length === 0 ? (
                    <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center">
                      <p className="text-sm text-slate-500">
                        Todavía no has agregado productos o servicios.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-slate-600">
                            <tr>
                              <th className="px-4 py-3">Descripción</th>
                              <th className="px-4 py-3">Cant.</th>
                              <th className="px-4 py-3">Precio</th>
                              <th className="px-4 py-3">Total</th>
                              <th className="px-4 py-3">Acción</th>
                            </tr>
                          </thead>
                          <tbody>
                            {items.map((itemActual, index) => (
                              <tr
                                key={index}
                                className="border-t border-slate-200"
                              >
                                <td className="px-4 py-4">
                                  {itemActual.descripcion}
                                </td>
                                <td className="px-4 py-4">
                                  {itemActual.cantidad}
                                </td>
                                <td className="px-4 py-4">
                                  ${itemActual.precio.toFixed(2)}
                                </td>
                                <td className="px-4 py-4 font-semibold">
                                  $
                                  {(
                                    itemActual.cantidad * itemActual.precio
                                  ).toFixed(2)}
                                </td>
                                <td className="px-4 py-4">
                                  <button
                                    type="button"
                                    onClick={() => eliminarItem(index)}
                                    className="text-sm font-semibold text-red-500 hover:text-red-600"
                                  >
                                    Eliminar
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                          <div>
                            <p className="text-sm font-black uppercase tracking-wide text-slate-500">
                              Resumen de la cotización
                            </p>
                            <h4 className="mt-2 text-xl font-black text-slate-950">
                              Total a cotizar
                            </h4>
                            <p className="mt-1 text-sm text-slate-500">
                              Revisa el valor final antes de guardar o enviar.
                            </p>
                          </div>

                          <div className="rounded-3xl bg-slate-950 px-6 py-5 text-right text-white">
                            <p className="text-xs font-black uppercase tracking-wide text-cyan-300">
                              Total
                            </p>
                            <p className="mt-1 text-4xl font-black">
                              ${total.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 grid gap-3 md:grid-cols-3">
                          <div className="rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs font-semibold text-slate-500">
                              Subtotal
                            </p>
                            <p className="mt-1 text-xl font-black text-slate-950">
                              ${subtotal.toFixed(2)}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs font-semibold text-slate-500">
                              IVA {porcentajeIva}%
                            </p>
                            <p className="mt-1 text-xl font-black text-slate-950">
                              ${iva.toFixed(2)}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-cyan-50 p-4">
                            <p className="text-xs font-semibold text-cyan-700">
                              Ítems agregados
                            </p>
                            <p className="mt-1 text-xl font-black text-cyan-700">
                              {items.length}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                        <p className="text-sm font-semibold text-slate-700">
                          ✅ Cotización lista para revisar
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Usa solo las acciones principales. Las opciones secundarias están agrupadas.
                        </p>

                        <div className="mt-4 grid gap-3 md:grid-cols-3">
                          <button
                            type="button"
                            onClick={activarVistaPrevia}
                            className={claseBotonPremium(
                              "rounded-xl border border-slate-300 bg-white px-5 py-4 font-semibold text-slate-700 hover:bg-slate-100",
                            )}
                          >
                            👁️ {textoBotonPremium("Revisar vista previa")}
                          </button>

                          <button
                            type="button"
                            onClick={guardarCotizacion}
                            className={claseBotonPremium(
                              "rounded-xl bg-slate-950 px-5 py-4 font-semibold text-white hover:bg-slate-800",
                            )}
                          >
                            💾 {textoBotonPremium("Guardar")}
                          </button>

                          <button
                            type="button"
                            onClick={abrirModalEnvio}
                            className={claseBotonPremium(
                              "rounded-xl bg-emerald-500 px-5 py-4 font-semibold text-white hover:bg-emerald-600",
                            )}
                          >
                            📤 {textoBotonPremium("Enviar")}
                          </button>
                        </div>

                        <details className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
                          <summary className="cursor-pointer text-sm font-bold text-slate-700">
                            Más opciones: PDF, imprimir o copiar mensaje
                          </summary>

                          <div className="mt-4 grid gap-3 md:grid-cols-3">
                            <button
                              type="button"
                              onClick={() => generarPDF()}
                              className={claseBotonPremium(
                                "rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300",
                              )}
                            >
                              ⬇️ {textoBotonPremium("Descargar PDF")}
                            </button>

                            <button
                              type="button"
                              onClick={imprimirCotizacionActual}
                              className={claseBotonPremium(
                                "rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100",
                              )}
                            >
                              🖨️ {textoBotonPremium("Imprimir")}
                            </button>

                            <button
                              type="button"
                              onClick={copiarMensajeWhatsApp}
                              className={claseBotonPremium(
                                "rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-3 font-semibold text-emerald-700 hover:bg-emerald-100",
                              )}
                            >
                              📋 {textoBotonPremium("Copiar mensaje")}
                            </button>
                          </div>
                        </details>
                      </div>
                    </>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    🗒️ Observaciones
                  </label>
                  <textarea
                    value={observaciones}
                    onChange={(event) => setObservaciones(event.target.value)}
                    placeholder="Ej: Esta cotización no incluye costos adicionales no especificados."
                    className="mt-2 min-h-24 w-full rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    🗒️ Notas internas
                  </label>
                  <textarea
                    value={notasInternas}
                    onChange={(event) => setNotasInternas(event.target.value)}
                    placeholder="Notas privadas, comentarios comerciales o recordatorios internos."
                    className="mt-2 min-h-20 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    📆 Fecha de seguimiento
                  </label>
                  <input
                    type="date"
                    value={fechaSeguimiento}
                    onChange={(event) =>
                      setFechaSeguimiento(event.target.value)
                    }
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                    <div>
                      <h4 className="font-bold">📄 Condiciones generales</h4>
                      <p className="mt-1 text-sm text-slate-500">
                        Edita las condiciones que aparecerán en la cotización.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditandoCondiciones(!editandoCondiciones)
                      }
                      className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {editandoCondiciones ? "Cerrar" : "Editar"}
                    </button>
                  </div>

                  {editandoCondiciones && (
                    <div className="mt-4">
                      <textarea
                        value={condiciones}
                        onChange={(event) => setCondiciones(event.target.value)}
                        className="min-h-56 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-400"
                      />
                      <div className="mt-3 flex flex-col gap-2 md:flex-row">
                        <button
                          type="button"
                          onClick={guardarCondiciones}
                          className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
                        >
                          Guardar condiciones
                        </button>
                        <button
                          type="button"
                          onClick={restaurarCondiciones}
                          className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Restaurar base
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    setAbrirCotizacionesGuardadas(!abrirCotizacionesGuardadas)
                  }
                  className="flex w-full items-center justify-between gap-4 rounded-2xl p-5 text-left hover:bg-slate-50"
                >
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      📚 Cotizaciones guardadas
                    </h4>
                    <p className="mt-1 text-xs text-slate-500">
                      Busca, filtra y gestiona tus cotizaciones.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      {cotizacionesFiltradas.length}/
                      {cotizacionesGuardadas.length}
                    </span>
                    <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">
                      {abrirCotizacionesGuardadas ? "Cerrar" : "Abrir"}
                    </span>
                  </div>
                </button>

                {abrirCotizacionesGuardadas && (
                  <div className="border-t border-slate-100 p-5">
                    <input
                      type="text"
                      value={busquedaCotizacion}
                      onChange={(event) =>
                        setBusquedaCotizacion(event.target.value)
                      }
                      placeholder="Buscar por cliente o número."
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-400"
                    />

                    <div className="mt-4 grid gap-2 sm:grid-cols-4">
                      {[
                        {
                          label: "Todas",
                          value: "todas",
                          icon: "📚",
                          count: cotizacionesGuardadas.length,
                        },
                        {
                          label: "Pendientes",
                          value: "pendientes",
                          icon: "📭",
                          count: cotizacionesGuardadas.filter((cotizacion) =>
                            ["borrador", "vista_previa", "vencida"].includes(
                              cotizacion.estado,
                            ),
                          ).length,
                        },
                        {
                          label: "Enviadas",
                          value: "enviada",
                          icon: "📤",
                          count: cotizacionesGuardadas.filter(
                            (cotizacion) => cotizacion.estado === "enviada",
                          ).length,
                        },
                        {
                          label: "Aprobadas",
                          value: "aprobada",
                          icon: "✅",
                          count: cotizacionesGuardadas.filter(
                            (cotizacion) => cotizacion.estado === "aprobada",
                          ).length,
                        },
                      ].map((filtro) => (
                        <button
                          key={filtro.value}
                          type="button"
                          onClick={() =>
                            setFiltroCotizaciones(
                              filtro.value as
                              | "todas"
                              | "pendientes"
                              | "enviada"
                              | "aprobada",
                            )
                          }
                          className={`rounded-2xl border p-3 text-left transition hover:-translate-y-1 ${filtroCotizaciones === filtro.value
                              ? "border-slate-950 bg-slate-950 text-white"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                            }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xl">{filtro.icon}</span>
                            <span className="rounded-full bg-white/20 px-2 py-1 text-xs font-black">
                              {filtro.count}
                            </span>
                          </div>
                          <p className="mt-2 text-xs font-black">{filtro.label}</p>
                        </button>
                      ))}
                    </div>

                    {cotizacionesFiltradas.length === 0 ? (
                      <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-center">
                        <p className="text-xs text-slate-500">
                          No hay cotizaciones que coincidan con tu búsqueda o
                          filtro.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 max-h-[720px] space-y-4 overflow-y-auto pr-1">
                        {cotizacionesFiltradas
                          .slice(0, 10)
                          .map((cotizacion) => {
                            const estadoVisual = obtenerEstadoCotizacion(
                              cotizacion.estado,
                            );

                            return (
                              <div
                                key={cotizacion.id}
                                className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="truncate font-black text-slate-950">
                                      {cotizacion.cliente.nombre ||
                                        "Cliente sin nombre"}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                      {cotizacion.numeroCotizacion} ·{" "}
                                      {new Date(
                                        cotizacion.creadaEn,
                                      ).toLocaleDateString("es-EC")}
                                    </p>

                                    <p className="mt-2 text-lg font-black text-slate-950">
                                      ${cotizacion.total.toFixed(2)}
                                    </p>
                                  </div>

                                  <span
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${estadoVisual.badge}`}
                                  >
                                    {estadoVisual.icono} {estadoVisual.texto}
                                  </span>
                                </div>

                                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      cargarCotizacionGuardada(cotizacion)
                                    }
                                    className="rounded-xl bg-cyan-50 px-3 py-3 text-xs font-black text-cyan-700 hover:bg-cyan-100"
                                  >
                                    👁️ Abrir
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      cargarCotizacionGuardada(cotizacion);
                                      setTimeout(() => {
                                        setMostrarModalEnvio(true);
                                      }, 250);
                                    }}
                                    className="rounded-xl bg-emerald-500 px-3 py-3 text-xs font-black text-white hover:bg-emerald-600"
                                  >
                                    📤 Enviar
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => generarPDF(cotizacion)}
                                    className="rounded-xl bg-slate-950 px-3 py-3 text-xs font-black text-white hover:bg-slate-800"
                                  >
                                    ⬇️ PDF
                                  </button>
                                </div>

                                <details className="mt-3 rounded-2xl border border-slate-200 bg-white p-3">
                                  <summary className="cursor-pointer text-xs font-black text-slate-700">
                                    Más opciones
                                  </summary>

                                  <div className="mt-3 grid grid-cols-2 gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        editarCotizacionGuardada(cotizacion)
                                      }
                                      className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                                    >
                                      ✏️ Nueva versión
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        duplicarCotizacionGuardada(cotizacion)
                                      }
                                      className="rounded-xl bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                                    >
                                      📄 Duplicar
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        abrirCotizacionEnNuevaPestana(cotizacion)
                                      }
                                      className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                                    >
                                      🪟 Ver en pestaña
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        eliminarCotizacionGuardada(cotizacion)
                                      }
                                      className="rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-200"
                                    >
                                      🗑️ Eliminar
                                    </button>
                                  </div>

                                  {renderBotonesEstado(cotizacion)}
                                </details>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setAbrirVistaPrevia(!abrirVistaPrevia)}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl p-5 text-left hover:bg-slate-50"
                >
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      👁️ Vista previa
                    </h4>
                    <p className="mt-1 text-xs text-slate-500">
                      Revisa el documento antes de guardarlo o enviarlo.
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">
                    {abrirVistaPrevia ? "Cerrar" : "Abrir"}
                  </span>
                </button>

                {abrirVistaPrevia && (
                  <div className="border-t border-slate-100 p-5">
                    {!mostrarPreview ? (
                      <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
                        <p className="text-sm font-semibold text-slate-700">
                          Todavía no hay vista previa.
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                          Agrega cliente, productos y haz clic en “Vista
                          previa”.
                        </p>
                      </div>
                    ) : (
                      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        {mostrarMarcaAgua && (
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04]">
                            <p className="rotate-[-25deg] text-5xl font-black text-slate-950">
                              Creado con CotizaFácil
                            </p>
                          </div>
                        )}

                        <div className="relative">
                          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wide text-cyan-600">
                                Cotización
                              </p>
                              <h3 className="mt-1 text-2xl font-black text-slate-950">
                                {numeroCotizacion}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500">
                                Fecha: {fecha}
                              </p>
                            </div>
                            <div className="text-right">
                              {empresa?.logo && (
                                <div className="ml-auto mb-2 flex h-12 w-20 items-center justify-center rounded-xl bg-slate-50 p-2">
                                  <img
                                    src={empresa.logo}
                                    alt="Logo de empresa"
                                    className="max-h-10 max-w-full object-contain"
                                  />
                                </div>
                              )}
                              <p className="text-sm font-black text-slate-950">
                                {empresa?.nombre || "Tu empresa"}
                              </p>
                              <p className="mt-1 text-[10px] text-slate-500">
                                {empresa?.correo || "correo@empresa.com"}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs font-semibold text-slate-500">
                              Cliente
                            </p>
                            <p className="mt-1 font-bold text-slate-950">
                              {clienteActual.nombre ||
                                "Cliente no especificado"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {clienteActual.identificacion ||
                                "Sin identificación"}
                            </p>
                          </div>

                          <div className="mt-4 space-y-2">
                            {items.map((itemActual, index) => (
                              <div
                                key={index}
                                className="flex justify-between gap-3 rounded-xl bg-slate-50 p-3 text-xs"
                              >
                                <div>
                                  <p className="font-semibold text-slate-800">
                                    {itemActual.descripcion}
                                  </p>
                                  <p className="text-slate-500">
                                    Cantidad: {itemActual.cantidad}
                                  </p>
                                </div>
                                <p className="font-black text-slate-950">
                                  $
                                  {(
                                    itemActual.cantidad * itemActual.precio
                                  ).toFixed(2)}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="mt-5 rounded-2xl bg-slate-950 p-4 text-white">
                            <div className="flex justify-between text-sm">
                              <span>Subtotal</span>
                              <strong>${subtotal.toFixed(2)}</strong>
                            </div>
                            <div className="mt-2 flex justify-between text-sm">
                              <span>IVA {porcentajeIva}%</span>
                              <strong>${iva.toFixed(2)}</strong>
                            </div>
                            <div className="mt-3 flex justify-between border-t border-white/20 pt-3 text-lg">
                              <strong>Total</strong>
                              <strong>${total.toFixed(2)}</strong>
                            </div>
                          </div>

                          <div className="mt-4 grid gap-2 md:grid-cols-2">
                            <button
                              type="button"
                              onClick={() => generarPDF()}
                              className={claseBotonPremium(
                                "rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-300",
                              )}
                            >
                              ⬇️ {textoBotonPremium("PDF")}
                            </button>
                            <button
                              type="button"
                              onClick={imprimirCotizacionActual}
                              className={claseBotonPremium(
                                "rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100",
                              )}
                            >
                              🖨️ {textoBotonPremium("Imprimir")}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
