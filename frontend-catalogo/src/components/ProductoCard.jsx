import { Link, useLocation } from 'react-router-dom'

function ProductoCard({
  id,
  nombre,
  imagen,
  categoria,
  marca,
  descripcion,
  precio,
  disponibilidad,
}) {
  const precioFormateado = precio.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
  })

  // Obtenemos los parámetros de búsqueda actuales.
  const location = useLocation()

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex h-52 items-center justify-center border-b border-slate-100 bg-white p-4">
        <img
          src={imagen}
          alt={nombre}
          className="h-full w-full object-contain"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-slate-500">
          {categoria} · {marca}
        </p>

        <h2 className="mt-2 text-lg font-bold text-[#0f2747]">
          {nombre}
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          {descripcion}
        </p>

        <p className="mt-auto pt-4 text-2xl font-bold text-[#0f2747]">
          {precioFormateado}
        </p>

        <p
          className={`mt-2 font-semibold ${
            disponibilidad === 'Disponible'
              ? 'text-green-600'
              : 'text-red-600'
          }`}
        >
          {disponibilidad}
        </p>

        {/* Enlace al detalle del producto seleccionado. */}
        <Link
          to={{
            pathname: `/productos/${id}`,
            search: location.search
          }}
          className="mt-5 block w-full rounded-md border border-[#f4c400] px-4 py-2 text-center font-bold text-[#d49d00] transition-colors hover:bg-[#0f2747] hover:text-white"
        >
          Ver más
        </Link>

      </div>
    </article>
  )
}

export default ProductoCard