import { HashRouter, Routes, Route } from 'react-router-dom'
import Catalogo from './pages/Catalogo.jsx'
import DetalleProducto from './pages/DetalleProducto.jsx'

function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Página principal del catálogo. */}
        <Route path="/" element={<Catalogo />} />

        {/* Página individual del producto seleccionado. */}
        <Route
          path="/productos/:id"
          element={<DetalleProducto />}
        />
      </Routes>
    </HashRouter>
  )
}

export default App
