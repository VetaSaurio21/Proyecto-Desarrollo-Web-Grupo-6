import mongoose from 'mongoose';

// Definimos la estructura de las categorías.
const categoriaSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true,
    min: 1
  },

  nombre: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },

  descripcion: {
    type: String,
    required: true,
    trim: true
  }
});

// Asociamos el modelo con la colección categorias.
const Categoria = mongoose.model(
  'Categoria',
  categoriaSchema,
  'categorias'
);

export default Categoria;
