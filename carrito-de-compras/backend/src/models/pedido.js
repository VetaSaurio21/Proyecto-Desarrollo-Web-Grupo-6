
import mongoose from "mongoose"

const pedidoEsquema = new mongoose.Schema({
  cliente: {
    nombre: {
      type: String,
      required: true
    },
    rut: {
      type: String,
      required: true
    }
  },

  productos: [{
    productoId: {
      type: String,
      required: true
    },
    nombre: {
      type: String,
      required: true
    },
    precio: {
      type: Number,
      required: true,
      min: 0
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0
    }
  }],

  costoEnvio: {
    type: Number,
    default: 0,
    min: 0
  },

  total: {
    type: Number,
    required: true,
    min: 0
  },

  estado: {
    type: String,
    default: "Pendiente"
  },

  fecha: {
    type: Date,
    default: Date.now
  }
})

export default mongoose.model("Pedido", pedidoEsquema)
