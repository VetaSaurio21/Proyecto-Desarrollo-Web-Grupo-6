
import { Router } from "express"

import {
    registrarCliente,
    mostrarClientes,
    mostrarCliente,
    actualizarCliente,
    eliminarCliente
} from "../controllers/clienteCont.js"

import {
    generarPedido,
    mostrarPedidos,
    mostrarPedido
} from "../controllers/pedidoCont.js"

const router = Router()

// ==============================
// RUTAS DE CLIENTES
// ==============================

// CREATE
router.post("/clientes", registrarCliente)

// READ - Mostrar todos
router.get("/clientes", mostrarClientes)

// READ - Mostrar uno
router.get("/clientes/:id", mostrarCliente)

// UPDATE
router.put("/clientes/:id", actualizarCliente)

// DELETE
router.delete("/clientes/:id", eliminarCliente)


// ==============================
// RUTAS DE PEDIDOS - RF3 / CU4
// ==============================

// GENERAR PEDIDO
router.post("/pedidos", generarPedido)

// MOSTRAR TODOS LOS PEDIDOS
router.get("/pedidos", mostrarPedidos)

// MOSTRAR UN PEDIDO
router.get("/pedidos/:id", mostrarPedido)

export default router
