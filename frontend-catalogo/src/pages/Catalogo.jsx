import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import ProductoCard from '../components/ProductoCard.jsx'

// Detectamos si el navegador acaba de recargar la página completa.
const navegacionActual = performance.getEntriesByType('navigation')[0]

// Si fue una recarga, eliminamos los filtros guardados.
if (navegacionActual?.type === 'reload') {
  sessionStorage.removeItem('catalogo_categoria')
  sessionStorage.removeItem('catalogo_marca')
  sessionStorage.removeItem('catalogo_precio')
  sessionStorage.removeItem('catalogo_disponibilidad')
}

function Catalogo() {

  // Obtenemos los parámetros de búsqueda de la URL de React.
  const [searchParams, setSearchParams] = useSearchParams()

  // Recuperamos el término escrito desde el encabezado.
  const terminoBusqueda = searchParams.get('buscar') ?? ''

  // Guardamos los productos obtenidos desde MongoDB.
  const [productos, setProductos] = useState([])

  // Indicamos si la consulta todavía está ejecutándose.
  const [cargando, setCargando] = useState(true)

  // Guardamos cualquier mensaje de error de la consulta.
  const [error, setError] = useState(null)

  // Recuperamos los filtros guardados durante esta sesión del navegador.
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(
    () => sessionStorage.getItem('catalogo_categoria') ?? ''
  )

  const [marcaSeleccionada, setMarcaSeleccionada] = useState(
    () => sessionStorage.getItem('catalogo_marca') ?? ''
  )

  const [precioSeleccionado, setPrecioSeleccionado] = useState(
    () => sessionStorage.getItem('catalogo_precio') ?? ''
  )

  const [disponibilidadSeleccionada, setDisponibilidadSeleccionada] = useState(
    () => sessionStorage.getItem('catalogo_disponibilidad') ?? ''
  )

  // Guardamos los filtros cada vez que el usuario cambia una selección.
  useEffect(() => {
    sessionStorage.setItem('catalogo_categoria', categoriaSeleccionada)
    sessionStorage.setItem('catalogo_marca', marcaSeleccionada)
    sessionStorage.setItem('catalogo_precio', precioSeleccionado)
    sessionStorage.setItem('catalogo_disponibilidad', disponibilidadSeleccionada)
  }, [
    categoriaSeleccionada,
    marcaSeleccionada,
    precioSeleccionado,
    disponibilidadSeleccionada
  ])

  // Consultamos los productos cuando se monta el componente.
  useEffect(() => {
    const controlador = new AbortController()

    const cargarProductos = async () => {
      try {
        setCargando(true)
        setError(null)

    // Construimos los parámetros de consulta de la API.
    const parametros = new URLSearchParams()

    // Incorporamos la categoría cuando el usuario selecciona una.
    if (categoriaSeleccionada !== '') {
        parametros.set('categoria', categoriaSeleccionada)
    }

    // Incorporamos la marca cuando el usuario selecciona una.
    if (marcaSeleccionada !== '') {
        parametros.set('marca', marcaSeleccionada)
    }

    // Incorporamos el precio cuando el usuario selecciona un rango.
    if (precioSeleccionado !== '') {
        parametros.set('precio', precioSeleccionado)
    }

    // Incorporamos la disponibilidad cuando el usuario selecciona un estado.
    if (disponibilidadSeleccionada !== '') {
        parametros.set('disponibilidad', disponibilidadSeleccionada)
    }

    // Incorporamos el término escrito en el buscador del encabezado.
    if (terminoBusqueda.trim() !== '') {
      parametros.set('buscar', terminoBusqueda.trim())
    }

    // Construimos la URL según la categoría seleccionada.
    const url = parametros.size > 0
        ? `http://localhost:4000/api/productos?${parametros.toString()}`
        : 'http://localhost:4000/api/productos'

    // Consultamos los productos filtrados desde MongoDB.
    const respuesta = await fetch(url, {
        signal: controlador.signal
    })

        // HTTP 404 o 500 no generan automáticamente un error en fetch.
        if (!respuesta.ok) {
          throw new Error(`Error HTTP ${respuesta.status}`)
        }

        // Convertimos la respuesta JSON en datos JavaScript.
        const datos = await respuesta.json()

        // Guardamos los productos recibidos.
        setProductos(datos)

      } catch (errorConsulta) {
        // Ignoramos cancelaciones normales del componente.
        if (errorConsulta.name !== 'AbortError') {
          console.error('Error al cargar productos:', errorConsulta)
          setError('No fue posible cargar los productos.')
        }

      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarProductos()

    // Cancelamos la solicitud si el componente se desmonta.
    return () => controlador.abort()

}, [
    categoriaSeleccionada,
    marcaSeleccionada,
    precioSeleccionado,
    disponibilidadSeleccionada,
    terminoBusqueda
  ])

  // Restablecemos los cuatro filtros y la búsqueda del encabezado.
  const limpiarFiltros = () => {
    setCategoriaSeleccionada('')
    setMarcaSeleccionada('')
    setPrecioSeleccionado('')
    setDisponibilidadSeleccionada('')

    // Eliminamos el término de búsqueda de la URL.
    setSearchParams({})
  }

  return (

    <>
      <Header />

      <main className="min-h-screen bg-white">
        <section className="mx-auto max-w-7xl px-6 py-10">
          <h1 className="text-center text-3xl font-bold uppercase text-[#0f2747]">
            Catálogo de Productos
          </h1>

          <p className="mt-3 text-center text-slate-600">
            Encuentra herramientas, materiales y productos para tus proyectos.
          </p>

            <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center justify-between">
                    <h2 className="font-bold text-[#0f2747]">
                        Filtrar productos
                    </h2>

                    <button
                        type="button"
                        onClick={limpiarFiltros}
                        className="font-semibold text-[#d49d00] transition-colors hover:text-[#0f2747]"
                    >
                        Limpiar filtros
                    </button>

                </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                    <label
                        htmlFor="categoria"
                        className="mb-2 block font-semibold text-[#0f2747]"
                    >
                        Categoría
                    </label>

                    <select
                        id="categoria"
                        value={categoriaSeleccionada}
                        onChange={(evento) => setCategoriaSeleccionada(evento.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none"
                    >
                        <option value="">Todas</option>
                        <option value="Herramientas">Herramientas</option>
                        <option value="Pinturas">Pinturas</option>
                        <option value="Electricidad">Electricidad</option>
                        <option value="Construcción">Construcción</option>
                    </select>

                </div>

                <div>
                    <label
                        htmlFor="marca"
                        className="mb-2 block font-semibold text-[#0f2747]"
                    >
                        Marca
                    </label>

                    <select
                        id="marca"
                        value={marcaSeleccionada}
                        onChange={(evento) => setMarcaSeleccionada(evento.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none"
                    >
                        <option value="">Todas</option>
                        <option value="Bosch">Bosch</option>
                        <option value="Stanley">Stanley</option>
                        <option value="Ceresita">Ceresita</option>
                        <option value="Makita">Makita</option>
                        <option value="Philips">Philips</option>
                        <option value="Melón">Melón</option>
                    </select>

                </div>

                <div>
                    <label
                        htmlFor="precio"
                        className="mb-2 block font-semibold text-[#0f2747]"
                    >
                        Precio
                    </label>

                    <select
                        id="precio"
                        value={precioSeleccionado}
                        onChange={(evento) => setPrecioSeleccionado(evento.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none"
                    >
                        <option value="">Todos</option>
                        <option value="bajo">Hasta $20.000</option>
                        <option value="medio">$20.001 - $50.000</option>
                        <option value="alto">Más de $50.000</option>
                    </select>

                </div>
            
                <div>
                    <label
                        htmlFor="disponibilidad"
                        className="mb-2 block font-semibold text-[#0f2747]"
                    >
                        Disponibilidad
                    </label>

                    <select
                        id="disponibilidad"
                        value={disponibilidadSeleccionada}
                        onChange={(evento) => setDisponibilidadSeleccionada(evento.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none"
                    >
                        <option value="">Todas</option>
                        <option value="Disponible">Disponible</option>
                        <option value="Agotado">Agotado</option>
                    </select>

                </div>
            </div>
            </div>

            {/* Mensaje mientras esperamos la respuesta del backend. */}
            {cargando && (
                <p className="mt-10 text-center text-slate-600">
                    Cargando productos...
                </p>
            )}

            {/* Mensaje si ocurre un problema de conexión. */}
            {error && (
                <p className="mt-10 text-center text-red-600">
                    {error}
                </p>
            )}

            {/* Mensaje cuando la consulta no encuentra productos. */}
            {!cargando && !error && productos.length === 0 && (
                <div className="mt-10 rounded-lg border border-slate-200 bg-slate-50 px-6 py-10 text-center">
                    <h2 className="text-xl font-bold text-[#0f2747]">
                        No se encontraron productos
                    </h2>

                    <p className="mt-3 text-slate-600">
                        No hay productos que coincidan con los filtros seleccionados.
                        Prueba con otras opciones o utiliza «Limpiar filtros».
                    </p>
                </div>
            )}

            {/* Tarjetas de productos obtenidos desde MongoDB. */}
            {!cargando && !error && productos.length > 0 && (
                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

                    {productos.map((producto) => (
                        <ProductoCard
                            key={producto.id}
                            id={producto.id}
                            nombre={producto.nombre}
                            imagen={producto.imagen}
                            categoria={producto.categoria}
                            marca={producto.marca}
                            descripcion={producto.descripcion}
                            precio={producto.precio}
                            disponibilidad={producto.disponibilidad}
                        />
                    ))}

                </div>
            )}

        </section>
      </main>
    </>
  )
}

export default Catalogo