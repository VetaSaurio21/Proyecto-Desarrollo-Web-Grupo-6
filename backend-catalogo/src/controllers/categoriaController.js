import Categoria from '../models/categoria.js';
import Producto from '../models/producto.js';

// Controlador para consultar todas las categorías.
export const obtenerCategorias = async (req, res) => {
  try {
    // Consultamos las categorías y las ordenamos por su ID.
    const categorias = await Categoria.find().sort({ id: 1 });

    // Respondemos con las categorías encontradas.
    return res.status(200).json(categorias);

  } catch (error) {
    console.error('Error al obtener las categorías:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al obtener las categorías'
    });
  }
};

// Controlador para registrar una nueva categoría.
export const crearCategoria = async (req, res) => {
  try {
    // Obtenemos los datos enviados desde Postman.
    const { id, nombre, descripcion } = req.body;

    // Verificamos que los campos obligatorios estén presentes.
    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      typeof nombre !== 'string' ||
      nombre.trim() === '' ||
      typeof descripcion !== 'string' ||
      descripcion.trim() === ''
    ) {
      return res.status(400).json({
        mensaje: 'Debe indicar un ID positivo, nombre y descripción válidos'
      });
    }

    // Buscamos una categoría que utilice el mismo ID o nombre.
    const categoriaExistente = await Categoria.findOne({
      $or: [
        { id },
        { nombre: { $regex: `^${nombre.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } }
      ]
    });

    if (categoriaExistente) {
      return res.status(409).json({
        mensaje: 'Ya existe una categoría con ese identificador o nombre'
      });
    }

    // Creamos una nueva categoría usando el modelo de Mongoose.
    const nuevaCategoria = new Categoria({
      id,
      nombre: nombre.trim(),
      descripcion: descripcion.trim()
    });

    // Guardamos la categoría en MongoDB.
    const categoriaGuardada = await nuevaCategoria.save();

    // Respondemos con HTTP 201 y la categoría registrada.
    return res.status(201).json({
      mensaje: 'Categoría creada correctamente',
      categoria: categoriaGuardada
    });

  } catch (error) {
    // MongoDB puede detectar un duplicado entre la búsqueda y el guardado.
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'Ya existe una categoría con ese identificador o nombre'
      });
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        mensaje: 'Los datos de la categoría no son válidos',
        detalle: error.message
      });
    }

    console.error('Error al crear la categoría:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al crear la categoría'
    });
  }
};

// Controlador para consultar una categoría mediante su ID.
export const obtenerCategoriaPorId = async (req, res) => {
  try {
    // Obtenemos el identificador enviado en la URL.
    const { id } = req.params;

    // Validamos que el identificador sea un entero positivo.
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
      return res.status(400).json({
        mensaje: 'El identificador de la categoría debe ser un número entero positivo'
      });
    }

    // Buscamos la categoría utilizando su identificador numérico.
    const categoria = await Categoria.findOne({ id: Number(id) });

    // Si no existe, devolvemos HTTP 404.
    if (!categoria) {
      return res.status(404).json({
        mensaje: 'Categoría no encontrada'
      });
    }

    // Respondemos con la categoría encontrada.
    return res.status(200).json(categoria);

  } catch (error) {
    console.error('Error al obtener la categoría:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al obtener la categoría'
    });
  }
};

// Controlador para actualizar una categoría existente.
export const actualizarCategoria = async (req, res) => {
  try {
    // Obtenemos y validamos el identificador de la URL.
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
      return res.status(400).json({
        mensaje: 'El identificador de la categoría debe ser un número entero positivo'
      });
    }

    // Extraemos únicamente los campos que permitiremos modificar.
    const datos = req.body;

    if (
      !datos ||
      typeof datos !== 'object' ||
      Array.isArray(datos) ||
      Object.hasOwn(datos, 'id') ||
      Object.hasOwn(datos, '_id')
    ) {
      return res.status(400).json({
        mensaje: 'El cuerpo de la solicitud no es válido o intenta modificar el identificador'
      });
    }

    const campos = Object.keys(datos);

    if (
      campos.length === 0 ||
      campos.some((campo) => !['nombre', 'descripcion'].includes(campo))
    ) {
      return res.status(400).json({
        mensaje: 'Solo se permite actualizar nombre o descripción'
      });
    }

    // Validamos los textos recibidos.
    for (const campo of campos) {
      if (typeof datos[campo] !== 'string' || datos[campo].trim() === '') {
        return res.status(400).json({
          mensaje: `${campo} debe contener un texto válido`
        });
      }
    }

    // Comprobamos que la categoría exista.
    const categoriaActual = await Categoria.findOne({ id: Number(id) });

    if (!categoriaActual) {
      return res.status(404).json({
        mensaje: 'Categoría no encontrada'
      });
    }

    // Construimos los cambios permitidos.
    const cambios = {};

    if (datos.descripcion !== undefined) {
      cambios.descripcion = datos.descripcion.trim();
    }

    if (datos.nombre !== undefined) {
      const nuevoNombre = datos.nombre.trim();

      // Evitamos nombres duplicados, sin distinguir mayúsculas.
      const nombreEscapado = nuevoNombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      const duplicada = await Categoria.findOne({
        id: { $ne: Number(id) },
        nombre: {
          $regex: `^${nombreEscapado}$`,
          $options: 'i'
        }
      });

      if (duplicada) {
        return res.status(409).json({
          mensaje: 'Ya existe otra categoría con ese nombre'
        });
      }

      // No renombramos categorías con productos hasta implementar
      // la sincronización entre ambas colecciones.
      if (nuevoNombre !== categoriaActual.nombre) {
        const tieneProductos = await Producto.exists({
          categoria: categoriaActual.nombre
        });

        if (tieneProductos) {
          return res.status(409).json({
            mensaje: 'La categoría tiene productos asociados y todavía no puede renombrarse'
          });
        }
      }

      cambios.nombre = nuevoNombre;
    }

    // Actualizamos y obtenemos el documento resultante.
    const categoriaActualizada = await Categoria.findOneAndUpdate(
      { id: Number(id) },
      { $set: cambios },
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    return res.status(200).json({
      mensaje: 'Categoría actualizada correctamente',
      categoria: categoriaActualizada
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'Ya existe una categoría con ese identificador o nombre'
      });
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        mensaje: 'Los datos de la categoría no son válidos'
      });
    }

    console.error('Error al actualizar la categoría:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al actualizar la categoría'
    });
  }
};

// Controlador para eliminar una categoría existente.
export const eliminarCategoria = async (req, res) => {
  try {
    // Obtenemos el identificador enviado en la URL.
    const { id } = req.params;

    // Validamos que sea un número entero positivo y seguro.
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
      return res.status(400).json({
        mensaje: 'El identificador de la categoría debe ser un número entero positivo'
      });
    }

    // Buscamos la categoría antes de intentar eliminarla.
    const categoria = await Categoria.findOne({ id: Number(id) });

    if (!categoria) {
      return res.status(404).json({
        mensaje: 'Categoría no encontrada'
      });
    }

    // Comprobamos si existen productos asociados a esta categoría.
    const tieneProductos = await Producto.exists({
      categoria: categoria.nombre
    });

    // Si tiene productos, impedimos la eliminación.
    if (tieneProductos) {
      return res.status(409).json({
        mensaje: 'No se puede eliminar la categoría porque tiene productos asociados'
      });
    }

    // Eliminamos la categoría utilizando su identificador.
    const categoriaEliminada = await Categoria.findOneAndDelete({
      id: Number(id)
    });

    // Confirmamos que la eliminación se realizó.
    if (!categoriaEliminada) {
      return res.status(404).json({
        mensaje: 'Categoría no encontrada'
      });
    }

    return res.status(200).json({
      mensaje: 'Categoría eliminada correctamente',
      categoria: categoriaEliminada
    });

  } catch (error) {
    console.error('Error al eliminar la categoría:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al eliminar la categoría'
    });
  }
};
