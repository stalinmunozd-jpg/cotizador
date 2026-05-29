"use client";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-white">
      <section className="relative min-h-screen px-6 py-8 md:px-12">
        <div className="absolute right-[-160px] top-[-160px] h-[420px] w-[420px] rounded-full bg-cyan-400/25 blur-3xl" />
        <div className="absolute bottom-[-180px] left-[-180px] h-[420px] w-[420px] rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-3xl" />

        <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col">
          <nav className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black tracking-tight">
                CotizaFácil
              </h1>
              <p className="text-xs font-medium text-slate-400">
                Cotizaciones profesionales en minutos
              </p>
            </div>

            <a
              href="/empezar"
              className="rounded-full bg-cyan-400 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-cyan-400/20 transition hover:-translate-y-1 hover:bg-cyan-300"
            >
              Empezar gratis
            </a>
          </nav>

          <div className="grid flex-1 gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-sm font-bold text-cyan-200">
                <span className="flex h-2 w-2 rounded-full bg-cyan-300" />
                Prueba gratis disponible ahora
              </div>

              <h2 className="mt-6 max-w-5xl text-5xl font-black leading-[0.95] tracking-tight md:text-7xl">
                Cotiza en minutos.
                <span className="block text-cyan-300">Envía al instante.</span>
              </h2>

              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 md:text-xl">
                Crea cotizaciones profesionales con tu marca, envíalas por
                WhatsApp o correo y da seguimiento a tus oportunidades sin
                perder tiempo.
              </p>

              <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-sm font-black uppercase tracking-wide text-cyan-300">
                  Así de fácil funciona
                </p>

                <h3 className="mt-2 text-2xl font-black md:text-3xl">
                  Cotiza, envía y confirma en cuestión de minutos.
                </h3>

                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  <div className="relative rounded-2xl bg-white/10 p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400 text-2xl">
                      📝
                    </div>
                    <h4 className="mt-4 text-lg font-black">1. Cotiza</h4>
                    <p className="mt-2 text-sm text-slate-300">
                      Agrega cliente, productos, servicios y valores en minutos.
                    </p>

                    <div className="absolute right-4 top-5 hidden text-2xl text-cyan-300 md:block">
                      →
                    </div>
                  </div>

                  <div className="relative rounded-2xl bg-white/10 p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400 text-2xl">
                      📤
                    </div>
                    <h4 className="mt-4 text-lg font-black">2. Envía</h4>
                    <p className="mt-2 text-sm text-slate-300">
                      Comparte la cotización por WhatsApp, Gmail o PDF.
                    </p>

                    <div className="absolute right-4 top-5 hidden text-2xl text-cyan-300 md:block">
                      →
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl">
                      ✅
                    </div>
                    <h4 className="mt-4 text-lg font-black">3. Listo</h4>
                    <p className="mt-2 text-sm text-slate-300">
                      Tu propuesta queda enviada y lista para seguimiento.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="/empezar"
                  className="rounded-2xl bg-cyan-400 px-8 py-5 text-center text-lg font-black text-slate-950 shadow-xl shadow-cyan-400/20 transition hover:-translate-y-1 hover:bg-cyan-300"
                >
                  🚀 Empieza tu prueba gratis ahora
                </a>

                <p className="text-sm text-slate-400">
                  Configura tu empresa y crea tu primera cotización profesional
                  en minutos.
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-cyan-400/20 blur-3xl" />

              <div className="relative mx-auto max-w-lg">
                <div className="relative rounded-[2rem] border border-white/10 bg-white/10 p-5 shadow-2xl backdrop-blur">
                  <div
                    className="absolute -right-4 -top-8 z-20 flex h-24 w-24 items-center justify-center rounded-full bg-cyan-400 text-5xl shadow-2xl shadow-cyan-400/20 md:-right-8 md:-top-10 md:h-32 md:w-32 md:text-7xl"
                    style={{
                      animation: "floatMascot 3s ease-in-out infinite",
                    }}
                  >
                    🦊
                  </div>

                  <div
                    className="absolute -left-3 top-16 z-20 rounded-2xl bg-white px-4 py-3 text-sm font-black text-slate-950 shadow-xl md:-left-8"
                    style={{
                      animation: "bubbleMove 4s ease-in-out infinite",
                    }}
                  >
                    ¡Cotización lista! ✨
                  </div>

                  <div
                    className="absolute -bottom-4 right-8 z-20 rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-black text-slate-950 shadow-xl"
                    style={{
                      animation: "bubbleMoveAlt 4.5s ease-in-out infinite",
                    }}
                  >
                    Enviado por WhatsApp ✅
                  </div>

                  <style jsx>{`
                    @keyframes floatMascot {
                      0% {
                        transform: translateY(0px) rotate(0deg) scale(1);
                      }
                      50% {
                        transform: translateY(-16px) rotate(4deg) scale(1.04);
                      }
                      100% {
                        transform: translateY(0px) rotate(0deg) scale(1);
                      }
                    }

                    @keyframes bubbleMove {
                      0% {
                        transform: translateY(0px);
                      }
                      50% {
                        transform: translateY(-10px);
                      }
                      100% {
                        transform: translateY(0px);
                      }
                    }

                    @keyframes bubbleMoveAlt {
                      0% {
                        transform: translateY(0px);
                      }
                      50% {
                        transform: translateY(10px);
                      }
                      100% {
                        transform: translateY(0px);
                      }
                    }

                    @keyframes pulseCard {
                      0% {
                        box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.25);
                      }
                      70% {
                        box-shadow: 0 0 0 18px rgba(34, 211, 238, 0);
                      }
                      100% {
                        box-shadow: 0 0 0 0 rgba(34, 211, 238, 0);
                      }
                    }
                  `}</style>

                  <div
                    className="rounded-[1.5rem] bg-white p-5 text-slate-950"
                    style={{
                      animation: "pulseCard 3.5s infinite",
                    }}
                  >
                    <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                      <div>
                        <p className="text-xs font-black uppercase tracking-wide text-cyan-600">
                          Cotización
                        </p>
                        <h3 className="mt-2 text-3xl font-black">COT-0001</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Lista para enviar
                        </p>
                      </div>

                      <div className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white">
                        Tu marca
                      </div>
                    </div>

                    <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-slate-500">
                        Cliente
                      </p>
                      <p className="mt-1 font-black">Empresa de ejemplo</p>
                      <p className="mt-1 text-sm text-slate-500">
                        contacto@empresa.com
                      </p>
                    </div>

                    <div className="mt-5 space-y-3">
                      <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
                        <div>
                          <p className="font-bold">Servicio profesional</p>
                          <p className="text-sm text-slate-500">Cantidad: 1</p>
                        </div>
                        <p className="font-black">$200.00</p>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
                        <div>
                          <p className="font-bold">Implementación</p>
                          <p className="text-sm text-slate-500">Cantidad: 1</p>
                        </div>
                        <p className="font-black">$100.00</p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-2xl bg-slate-950 p-5 text-white">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <strong>$300.00</strong>
                      </div>

                      <div className="mt-2 flex justify-between text-sm">
                        <span>IVA 15%</span>
                        <strong>$45.00</strong>
                      </div>

                      <div className="mt-4 flex justify-between border-t border-white/20 pt-4 text-xl">
                        <strong>Total</strong>
                        <strong>$345.00</strong>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      <div className="rounded-xl bg-cyan-50 p-3 text-center text-xs font-black text-cyan-700">
                        Cotiza
                      </div>

                      <div className="rounded-xl bg-emerald-50 p-3 text-center text-xs font-black text-emerald-700">
                        Envía
                      </div>

                      <div className="rounded-xl bg-purple-50 p-3 text-center text-xs font-black text-purple-700">
                        Listo
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                    <p className="text-2xl font-black">3</p>
                    <p className="text-xs text-slate-300">pasos simples</p>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                    <p className="text-2xl font-black">PDF</p>
                    <p className="text-xs text-slate-300">profesional</p>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                    <p className="text-2xl font-black">WA</p>
                    <p className="text-xs text-slate-300">WhatsApp</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pb-8">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <div className="grid gap-4 md:grid-cols-4">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-2xl">💼</p>
                  <h3 className="mt-3 font-black">Cotiza rápido</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Crea propuestas profesionales en minutos.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-2xl">🏢</p>
                  <h3 className="mt-3 font-black">Usa tu marca</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Logo, datos y hoja membretada personalizada.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-2xl">📤</p>
                  <h3 className="mt-3 font-black">Envía fácil</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Comparte por PDF, WhatsApp o correo.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-2xl">📊</p>
                  <h3 className="mt-3 font-black">Da seguimiento</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    No pierdas oportunidades comerciales.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <section className="pb-12">
            <div className="rounded-[2rem] border border-cyan-300/20 bg-cyan-400 p-6 text-slate-950 shadow-2xl shadow-cyan-400/20 md:p-10">
              <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-center">
                <div className="relative flex justify-center">
                  <div className="absolute inset-0 rounded-full bg-slate-950/10 blur-3xl" />

                  <div
                    className="relative w-full max-w-sm rounded-[2rem] bg-white p-6 shadow-2xl"
                    style={{
                      animation: "computerFloat 3.8s ease-in-out infinite",
                    }}
                  >
                    <style jsx>{`
            @keyframes computerFloat {
              0% {
                transform: translateY(0px);
              }
              50% {
                transform: translateY(-12px);
              }
              100% {
                transform: translateY(0px);
              }
            }

            @keyframes handWave {
              0% {
                transform: rotate(0deg);
              }
              50% {
                transform: rotate(12deg);
              }
              100% {
                transform: rotate(0deg);
              }
            }
          `}</style>

                    <div className="mx-auto flex h-32 w-48 items-center justify-center rounded-2xl bg-slate-950 text-6xl">
                      🦊
                    </div>

                    <div className="mx-auto h-4 w-24 rounded-b-xl bg-slate-800" />

                    <div
                      className="absolute right-8 top-12 text-4xl"
                      style={{
                        animation: "handWave 1.6s ease-in-out infinite",
                      }}
                    >
                      👋
                    </div>

                    <div className="mt-6 rounded-2xl bg-slate-100 p-4">
                      <p className="text-sm font-black text-slate-950">
                        ¡Hola! Yo te ayudo a cotizar.
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        En pocos minutos puedes tener tu PDF listo para enviar.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-black uppercase tracking-wide text-slate-800">
                    Tu ventaja comercial
                  </p>

                  <h3 className="mt-3 text-4xl font-black leading-tight md:text-5xl">
                    De una idea a una cotización enviada en minutos.
                  </h3>

                  <p className="mt-5 max-w-2xl text-lg font-medium text-slate-800">
                    CotizaFácil está pensado para negocios que necesitan responder rápido,
                    verse profesionales y no perder clientes por demoras al preparar una
                    propuesta.
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                      <p className="text-3xl">📝</p>
                      <h4 className="mt-3 font-black">Cotiza</h4>
                      <p className="mt-1 text-sm text-slate-600">
                        Completa datos y productos.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                      <p className="text-3xl">📤</p>
                      <h4 className="mt-3 font-black">Envía</h4>
                      <p className="mt-1 text-sm text-slate-600">
                        WhatsApp, correo o PDF.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                      <p className="text-3xl">✅</p>
                      <h4 className="mt-3 font-black">Listo</h4>
                      <p className="mt-1 text-sm text-slate-600">
                        Tu propuesta ya está enviada.
                      </p>
                    </div>
                  </div>

                  <a
                    href="/empezar"
                    className="mt-8 inline-block rounded-2xl bg-slate-950 px-8 py-5 text-center text-lg font-black text-white shadow-xl transition hover:-translate-y-1 hover:bg-slate-800"
                  >
                    🚀 Empieza tu prueba gratis ahora
                  </a>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}