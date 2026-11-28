import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

function Header() {

  // Guardamos el texto escrito en el buscador.
  const [textoBusqueda, setTextoBusqueda] = useState('')

  // Permite navegar a otra ruta de React.
  const navigate = useNavigate()

  // Obtenemos el término de búsqueda que aparece en la URL.
  const [searchParams] = useSearchParams()
  const terminoActual = searchParams.get('buscar') ?? ''

  // Sincronizamos el campo visible con la búsqueda de la URL.
  useEffect(() => {
    setTextoBusqueda(terminoActual)
  }, [terminoActual])

  // Procesamos la búsqueda enviada por el usuario.
  const buscarProductos = (evento) => {
    evento.preventDefault()

    const texto = textoBusqueda.trim()

    // Evitamos realizar búsquedas vacías.
    if (texto === '') {
      return
    }

    // Construimos el parámetro de forma segura.
    const parametros = new URLSearchParams()
    parametros.set('buscar', texto)

    // Navegamos al catálogo conservando el término.
    navigate(`/?${parametros.toString()}`)
  }

  return (

    <header className="bg-[#0f2747] text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="shrink-0">
          <img
            src="/img/logo.png"
            alt="Ferretería El Constructor"
            className="w-52 h-auto"
          />
        </div>

        {/* Formulario para buscar productos desde cualquier página. */}
        <form
          onSubmit={buscarProductos}
          className="mx-8 flex flex-1"
        >
          <input
            type="search"
            placeholder="Buscar productos..."
            value={textoBusqueda}
            onChange={(evento) => setTextoBusqueda(evento.target.value)}
            maxLength={100}
            aria-label="Buscar productos"
            className="w-full rounded-l-md bg-white px-4 py-2 text-slate-800 outline-none"
          />

          <button
            type="submit"
            className="rounded-r-md bg-[#f4c400] px-5 py-2 font-bold text-[#0f2747] transition-colors hover:bg-yellow-400"
          >
            Buscar
          </button>
        </form>

        <nav>
          <ul className="flex items-center gap-8 font-semibold">
            <li>
              <a
                href="#"
                className="transition-colors hover:text-[#f4c400]"
              >
                Inicio
              </a>
            </li>

            <li>
              <a
                href="#"
                className="transition-colors hover:text-[#f4c400]"
              >
                Catálogo
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Header