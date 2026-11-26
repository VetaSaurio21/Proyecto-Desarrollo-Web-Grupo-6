import { Router } from 'express';

import {
  obtenerCategorias,
  crearCategoria,
  obtenerCategoriaPorId,
  actualizarCategoria,
  eliminarCategoria
} from '../controllers/categoriaController.js';

// Creamos un enrutador independiente para categorías.
const router = Router();

// Ruta para consultar todas las categorías.
router.get('/categorias', obtenerCategorias);

// Ruta para consultar una categoría individual.
router.get('/categorias/:id', obtenerCategoriaPorId);

// Ruta para registrar una nueva categoría.
router.post('/categorias', crearCategoria);

// Ruta para actualizar una categoría existente.
router.put('/categorias/:id', actualizarCategoria);

// Ruta para eliminar una categoría existente.
router.delete('/categorias/:id', eliminarCategoria);

// Exportamos las rutas para utilizarlas en app.js.
export default router;
