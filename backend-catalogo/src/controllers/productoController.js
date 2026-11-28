import Producto from '../models/producto.js';
import Categoria from '../models/categoria.js';

// Controlador para obtener todos los productos.
export const obtenerProductos = async (req, res) => {
  try {
    // Obtenemos los filtros y el texto de búsqueda enviados en la URL.
    const { categoria, marca, precio, disponibilidad, buscar } = req.query;

    // Construimos el filtro que utilizaremos en MongoDB.
    const filtro = {};

    // Filtro por categoría.
    if (typeof categoria === 'string' && categoria.trim() !== '') {
      filtro.categoria = categoria.trim();
    }

    // Filtro por marca.
    if (typeof marca === 'string' && marca.trim() !== '') {
      filtro.marca = marca.trim();
    }

    // Filtro por disponibilidad.
    if (typeof disponibilidad === 'string' && disponibilidad.trim() !== '') {
      const estado = disponibilidad.trim();

      if (!['Disponible', 'Agotado'].includes(estado)) {
        return res.status(400).json({
          mensaje: 'La disponibilidad debe ser Disponible o Agotado'
        });
      }

      filtro.disponibilidad = estado;
    }

    // Filtro por rango de precio.
    if (typeof precio === 'string' && precio.trim() !== '') {
      const rango = precio.trim().toLowerCase();

      if (rango === 'bajo') {
        filtro.precio = { $lte: 20000 };
      } else if (rango === 'medio') {
        filtro.precio = { $gte: 20001, $lte: 50000 };
      } else if (rango === 'alto') {
        filtro.precio = { $gt: 50000 };
      } else {
        return res.status(400).json({
          mensaje: 'El precio debe ser bajo, medio o alto'
        });
      }
    }

    // Búsqueda de productos por nombre, marca o descripción.
    if (buscar !== undefined) {

      // Validamos que la búsqueda recibida sea un texto.
      if (typeof buscar !== 'string') {
        return res.status(400).json({
          mensaje: 'El término de búsqueda debe ser un texto válido'
        });
      }

      const textoBusqueda = buscar.trim();

      // Si el usuario envía un texto vacío, no aplicamos búsqueda.
      if (textoBusqueda !== '') {

        // Limitamos el tamaño del texto recibido.
        if (textoBusqueda.length > 100) {
          return res.status(400).json({
            mensaje: 'El término de búsqueda no puede superar 100 caracteres'
          });
        }

        // Evitamos interpretar los caracteres del usuario como
        // instrucciones especiales de una expresión regular.
        const textoSeguro = textoBusqueda.replace(
          /[.*+?^${}()|[\]\\]/g,
          '\\$&'
        );

        // Buscamos coincidencias en cualquiera de estos campos.
        filtro.$or = [
          { nombre: { $regex: textoSeguro, $options: 'i' } },
          { marca: { $regex: textoSeguro, $options: 'i' } },
          { descripcion: { $regex: textoSeguro, $options: 'i' } }
        ];
      }
    }

    // Consultamos los productos que cumplan todas las condiciones.
    const productos = await Producto.find(filtro).sort({ id: 1 });

    // Respondemos con los productos encontrados.
    return res.status(200).json(productos);

  } catch (error) {
    // Registramos el error para facilitar su diagnóstico.
    console.error('Error al obtener productos:', error.message);

    // Respondemos sin exponer detalles internos del servidor.
    return res.status(500).json({
      mensaje: 'Error interno al obtener los productos'
    });
  }
};

// Controlador para consultar un producto por su identificador.
export const obtenerProductoPorId = async (req, res) => {
  try {
    // Obtenemos el identificador enviado en la URL.
    const { id } = req.params;

    // Validamos que el ID sea un entero positivo y seguro.
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
      return res.status(400).json({
        mensaje: 'El identificador del producto debe ser un número entero positivo'
      });
    }

    // Buscamos un único producto utilizando su campo id.
    const producto = await Producto.findOne({ id: Number(id) });

    // Si no encontramos el producto, respondemos con HTTP 404.
    if (!producto) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado'
      });
    }

    // Si existe, devolvemos el producto encontrado.
    return res.status(200).json(producto);

  } catch (error) {
    console.error('Error al obtener el producto:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al obtener el producto'
    });
  }
};

// Controlador para registrar un nuevo producto.
export const crearProducto = async (req, res) => {
  try {

    // Obtenemos los datos enviados desde Postman.
    const datosProducto = req.body;

    // Verificamos que se haya enviado un objeto JSON válido.
    if (
      !datosProducto ||
      typeof datosProducto !== 'object' ||
      Array.isArray(datosProducto)
    ) {
      return res.status(400).json({
        mensaje: 'Debe enviar los datos del producto en formato JSON'
      });
    }

    // Validamos que el identificador sea un entero positivo y seguro.
    if (
      !Number.isSafeInteger(datosProducto.id) ||
      datosProducto.id <= 0
    ) {
      return res.status(400).json({
        mensaje: 'El identificador del producto debe ser un número entero positivo'
      });
    }

    // Validamos que la categoría sea un texto no vacío.
    if (
      typeof datosProducto.categoria !== 'string' ||
      datosProducto.categoria.trim() === ''
    ) {
      return res.status(400).json({
        mensaje: 'Debe indicar una categoría válida'
      });
    }

    // Quitamos espacios innecesarios del nombre recibido.
    const nombreCategoria = datosProducto.categoria.trim();

    // Comprobamos que la categoría exista en MongoDB.
    const categoriaExistente = await Categoria.findOne({
      nombre: nombreCategoria
    });

    if (!categoriaExistente) {
      return res.status(400).json({
        mensaje: 'La categoría indicada no existe'
      });
    }

    // Creamos el producto con una categoría registrada.
    const nuevoProducto = new Producto({
      ...datosProducto,
      categoria: categoriaExistente.nombre
    });

    // Guardamos el documento en MongoDB.
    const productoGuardado = await nuevoProducto.save();

    // Respondemos con HTTP 201 y el producto registrado.
    return res.status(201).json({
      mensaje: 'Producto creado correctamente',
      producto: productoGuardado
    });

  } catch (error) {
    // Manejamos campos faltantes o valores que no cumplen el esquema.
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        mensaje: 'Los datos del producto no son válidos',
        detalle: error.message
      });
    }

    // Detectamos un identificador duplicado en MongoDB.
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'Ya existe un producto con ese identificador'
      });
    }

    console.error('Error al crear el producto:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al crear el producto'
    });
  }
};

// Controlador para actualizar un producto existente.
export const actualizarProducto = async (req, res) => {
  try {
    // Obtenemos el identificador enviado en la URL.
    const { id } = req.params;

    // Validamos que el ID sea un entero positivo y seguro.
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
      return res.status(400).json({
        mensaje: 'El identificador del producto debe ser un número entero positivo'
      });
    }

    // Obtenemos los campos que deseamos actualizar.
    const datosActualizados = req.body;

    // Verificamos que se haya enviado un objeto JSON válido.
    if (
      !datosActualizados ||
      typeof datosActualizados !== 'object' ||
      Array.isArray(datosActualizados)
    ) {
      return res.status(400).json({
        mensaje: 'Debe enviar un objeto JSON válido'
      });
    }

    // Impedimos modificar el identificador original del producto.
    if (
      Object.hasOwn(datosActualizados, 'id') ||
      Object.hasOwn(datosActualizados, '_id')
    ) {
      return res.status(400).json({
        mensaje: 'No se permite modificar el identificador del producto'
      });
    }

    // Definimos los únicos campos que pueden actualizarse.
    const camposPermitidos = [
      'nombre',
      'imagen',
      'categoria',
      'marca',
      'descripcion',
      'precio',
      'disponibilidad'
    ];

    // Obtenemos los nombres de las propiedades enviadas.
    const camposRecibidos = Object.keys(datosActualizados);

    // Comprobamos que se haya enviado al menos un campo.
    if (camposRecibidos.length === 0) {
      return res.status(400).json({
        mensaje: 'Debe indicar al menos un campo para actualizar'
      });
    }

    // Buscamos propiedades que no pertenezcan al producto.
    const camposInvalidos = camposRecibidos.filter(
      (campo) => !camposPermitidos.includes(campo)
    );

    // Rechazamos las propiedades desconocidas o internas.
    if (camposInvalidos.length > 0) {
      return res.status(400).json({
        mensaje: 'La solicitud contiene campos no permitidos',
        camposInvalidos
      });
    }

    // Si se intenta modificar la categoría, comprobamos que exista.
    if (Object.hasOwn(datosActualizados, 'categoria')) {

      // La categoría debe ser un texto no vacío.
      if (
        typeof datosActualizados.categoria !== 'string' ||
        datosActualizados.categoria.trim() === ''
      ) {
        return res.status(400).json({
          mensaje: 'Debe indicar una categoría válida'
        });
      }

      // Eliminamos los espacios innecesarios.
      const nombreCategoria = datosActualizados.categoria.trim();

      // Buscamos la categoría en MongoDB.
      const categoriaExistente = await Categoria.findOne({
        nombre: nombreCategoria
      });

      // Impedimos asignar una categoría inexistente.
      if (!categoriaExistente) {
        return res.status(400).json({
          mensaje: 'La categoría indicada no existe'
        });
      }

      // Utilizamos el nombre registrado en MongoDB.
      datosActualizados.categoria = categoriaExistente.nombre;
    }

    // Buscamos el producto por su identificador y aplicamos los cambios.
    const productoActualizado = await Producto.findOneAndUpdate(
      { id: Number(id) },
      { $set: datosActualizados },
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    // Si el producto no existe, devolvemos HTTP 404.
    if (!productoActualizado) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado'
      });
    }

    // Respondemos con el producto actualizado.
    return res.status(200).json({
      mensaje: 'Producto actualizado correctamente',
      producto: productoActualizado
    });

  } catch (error) {
    if (error.name === 'ValidationError' ||
        error.name === 'CastError') {
      return res.status(400).json({
        mensaje: 'Los datos del producto no son válidos',
        detalle: error.message
      });
    }

    console.error('Error al actualizar el producto:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al actualizar el producto'
    });
  }
};

// Controlador para eliminar un producto existente.
export const eliminarProducto = async (req, res) => {
  try {
    // Obtenemos el identificador enviado en la URL.
    const { id } = req.params;

    // Validamos que el ID sea un entero positivo y seguro.
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
      return res.status(400).json({
        mensaje: 'El identificador del producto debe ser un número entero positivo'
      });
    }

    // Buscamos y eliminamos el producto mediante su campo id.
    const productoEliminado = await Producto.findOneAndDelete({
      id: Number(id)
    });

    // Si no existe, informamos que no fue encontrado.
    if (!productoEliminado) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado'
      });
    }

    // Confirmamos la eliminación.
    return res.status(200).json({
      mensaje: 'Producto eliminado correctamente',
      producto: productoEliminado
    });

  } catch (error) {
    console.error('Error al eliminar el producto:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al eliminar el producto'
    });
  }
};
