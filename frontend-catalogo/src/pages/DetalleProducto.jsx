import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Header from '../components/Header.jsx'

function DetalleProducto() {

  // Obtenemos el ID directamente desde la URL.
  const { id } = useParams()

  // Obtenemos los parámetros de búsqueda que acompañan al producto.
  const location = useLocation()

  // Guardamos el producto recibido desde MongoDB.
  const [producto, setProducto] = useState(null)

  // Controlamos los estados de carga y error.
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controlador = new AbortController()

    const cargarProducto = async () => {
      try {
        setCargando(true)
        setError(null)
        setProducto(null)

        // Consultamos únicamente el producto seleccionado.
        const respuesta = await fetch(
          `http://localhost:4000/api/productos/${id}`,
          { signal: controlador.signal }
        )

        if (respuesta.status === 404) {
          throw new Error('El producto solicitado no existe.')
        }

        if (!respuesta.ok) {
          throw new Error('No fue posible consultar el producto.')
        }

        // Convertimos la respuesta JSON en un objeto JavaScript.
        const datos = await respuesta.json()

        if (!controlador.signal.aborted) {
          setProducto(datos)
        }

      } catch (errorConsulta) {
        if (errorConsulta.name !== 'AbortError') {
          console.error('Error al consultar el producto:', errorConsulta)

          if (!controlador.signal.aborted) {
            setError(errorConsulta.message)
          }
        }

      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarProducto()

    return () => controlador.abort()

  }, [id])

  // Formateamos el precio en pesos chilenos.
  const precioFormateado = producto?.precio.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
  })

  return (
    <>
      <Header />

      <main className="min-h-screen bg-white">
        <section className="mx-auto max-w-7xl px-6 py-10">

          {/* Navegación de regreso al catálogo. */}
          <Link
            to={{
                pathname: '/',
                search: location.search
            }}
            className="inline-flex items-center font-semibold text-[#0f2747] hover:text-[#d49d00]"
          >
            ← Volver al catálogo
          </Link>

          {/* Mensaje mientras consultamos la API. */}
          {cargando && (
            <p className="mt-10 text-center text-slate-600">
              Cargando producto...
            </p>
          )}

          {/* Mensaje cuando la consulta falla. */}
          {!cargando && error && (
            <div className="mt-10 rounded-lg border border-red-200 bg-red-50 p-6">
              <p className="font-semibold text-red-700">
                {error}
              </p>
            </div>
          )}

          {/* Mostramos el producto cuando la consulta termina. */}
          {!cargando && !error && producto && (
            <article className="mt-8 grid grid-cols-1 gap-10 rounded-lg border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">

              {/* Imagen ampliada. */}
              <div className="flex min-h-80 items-center justify-center rounded-lg bg-slate-50 p-6">
                <img
                  src={producto.imagen}
                  alt={producto.nombre}
                  className="max-h-96 w-full object-contain"
                />
              </div>

              {/* Información del producto. */}
              <div className="flex flex-col">

                <p className="text-sm font-semibold text-slate-500">
                  {producto.categoria} · {producto.marca}
                </p>

                <h1 className="mt-3 text-3xl font-bold text-[#0f2747]">
                  {producto.nombre}
                </h1>

                <p className="mt-6 text-base leading-relaxed text-slate-600">
                  {producto.descripcion}
                </p>

                <p className="mt-8 text-3xl font-bold text-[#0f2747]">
                  {precioFormateado}
                </p>

                <p
                  className={`mt-3 font-semibold ${
                    producto.disponibilidad === 'Disponible'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {producto.disponibilidad}
                </p>

                <Link
                  to={{
                    pathname: '/',
                    search: location.search
                  }}
                  className="mt-8 inline-block rounded-md bg-[#f4c400] px-6 py-3 text-center font-bold text-[#0f2747] transition-colors hover:bg-[#d49d00]"
                >
                  Volver al catálogo
                </Link>

              </div>
            </article>
          )}

        </section>
      </main>
    </>
  )
}

export default DetalleProducto
