import mongoose from 'mongoose';
import connectDB from '../db.js';
import Categoria from '../models/categoria.js';

// Definimos las cuatro categorías iniciales del catálogo.
const categoriasIniciales = [
  {
    id: 1,
    nombre: 'Herramientas',
    descripcion: 'Herramientas para trabajos, reparaciones y construcción'
  },
  {
    id: 2,
    nombre: 'Pinturas',
    descripcion: 'Pinturas y productos para terminaciones'
  },
  {
    id: 3,
    nombre: 'Electricidad',
    descripcion: 'Materiales y accesorios eléctricos'
  },
  {
    id: 4,
    nombre: 'Construcción',
    descripcion: 'Materiales para obras y construcción'
  }
];

// Función encargada de registrar las categorías iniciales.
const cargarCategorias = async () => {
  try {
    // Establecemos la conexión con MongoDB.
    await connectDB();

    // Aseguramos la creación de los índices definidos en el modelo.
    await Categoria.init();

    // Preparamos una operación por cada categoría.
    const operaciones = categoriasIniciales.map((categoria) => ({
      updateOne: {
        filter: { id: categoria.id },
        update: { $setOnInsert: categoria },
        upsert: true
      }
    }));

    // Ejecutamos las operaciones en MongoDB.
    const resultado = await Categoria.bulkWrite(operaciones);

    console.log(`Categorías nuevas insertadas: ${resultado.upsertedCount}`);
    console.log(`Categorías que ya existían: ${resultado.matchedCount}`);
    console.log('Carga inicial de categorías finalizada correctamente');

  } catch (error) {
    console.error('Error al cargar las categorías:', error.message);
    process.exitCode = 1;

  } finally {
    // Cerramos la conexión al terminar el procedimiento.
    await mongoose.disconnect();
  }
};

cargarCategorias();
