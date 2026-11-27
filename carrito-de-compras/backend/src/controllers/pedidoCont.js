import Pedido from "../models/pedido.js"

// Generar pedido desde el checkout de la tienda
export const generarPedido = async (req, res) => {
  try {
    const { cliente, productos, costoEnvio = 0 } = req.body

    if (!cliente?.nombre || !cliente?.rut) {
      return res.status(400).json({
        mensaje: "Debes proporcionar el nombre y RUT del cliente"
      })
    }

    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({
        mensaje: "El pedido debe contener productos"
      })
    }

    const envio = Number(costoEnvio)
    if (!Number.isFinite(envio) || envio < 0) {
      return res.status(400).json({ mensaje: "Costo de envío inválido" })
    }

    let subtotalPedido = 0

    const productosPedido = productos.map((producto) => {
      const precio = Number(producto.precio)
      const cantidad = Number(producto.cantidad)

      if (
        !producto.nombre ||
        !Number.isFinite(precio) ||
        precio < 0 ||
        !Number.isInteger(cantidad) ||
        cantidad < 1
      ) {
        throw new Error("Producto, precio o cantidad inválidos")
      }

      const subtotal = precio * cantidad
      subtotalPedido += subtotal

      return {
        productoId: String(producto.productoId ?? ""),
        nombre: producto.nombre,
        precio,
        cantidad,
        subtotal
      }
    })

    const nuevoPedido = await Pedido.create({
      cliente: {
        nombre: String(cliente.nombre).trim(),
        rut: String(cliente.rut).trim()
      },
      productos: productosPedido,
      costoEnvio: envio,
      total: subtotalPedido + envio
    })

    return res.status(201).json({
      mensaje: "Pedido generado correctamente",
      pedido: nuevoPedido
    })
  } catch (error) {
    console.error("Error al generar pedido:", error)
    return res.status(400).json({ mensaje: error.message })
  }
}

// Consultar todos los pedidos
export const mostrarPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find().sort({ fecha: -1 })
    return res.status(200).json(pedidos)
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al consultar pedidos",
      error: error.message
    })
  }
}

// Consultar un pedido
export const mostrarPedido = async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id)
    if (!pedido) {
      return res.status(404).json({ mensaje: "Pedido no encontrado" })
    }
    return res.status(200).json(pedido)
  } catch (error) {
    return res.status(400).json({
      mensaje: "No se pudo consultar el pedido",
      error: error.message
    })
  }
}
