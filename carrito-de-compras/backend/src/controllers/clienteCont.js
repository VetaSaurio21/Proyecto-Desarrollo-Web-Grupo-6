/*import Cliente from "../models/cliente.js"
export const cliente = async (req,res) => {
  try{ 
    //console.log(req.body)
    res.send('Registrando')
    const {nombre, rut, edad} = req.body
    //console.log(nombre,rut,edad)
    const nuevoCliente = new Cliente({
        nombre,
        rut,
        edad
    })
    //console.log(nuevoCliente)
    await nuevoCliente.save()
  }catch(error){
    console.log(error)
  }
}*/
import Cliente from "../models/cliente.js"
// ==========================================
// 1. REGISTRAR UN CLIENTE - CREATE
// ==========================================
export const registrarCliente = async (req, res) => {
    try {
        const { nombre, rut, edad } = req.body
        const nuevoCliente = new Cliente({
            nombre,
            rut,
            edad
        })
        await nuevoCliente.save()
        res.status(201).json({
            mensaje: "Cliente registrado correctamente",
            cliente: nuevoCliente
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            mensaje: "Error al registrar el cliente",
            error: error.message
        })
    }
}
// ==========================================
// 2. MOSTRAR TODOS LOS CLIENTES - READ
// ==========================================
export const mostrarClientes = async (req, res) => {
    try {
        const clientes = await Cliente.find()
        res.status(200).json(clientes)
    } catch (error) {
        console.log(error)
        res.status(500).json({
            mensaje: "Error al mostrar los clientes",
            error: error.message
        })
    }
}
// ==========================================
// 3. MOSTRAR UN SOLO CLIENTE - READ
// ==========================================
export const mostrarCliente = async (req, res) => {
    try {
        const { id } = req.params
        const cliente = await Cliente.findById(id)

        if (!cliente) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            })
        }
        res.status(200).json(cliente)
    } catch (error) {
        console.log(error)
        res.status(500).json({
            mensaje: "Error al buscar el cliente",
            error: error.message
        })
    }
}
// ==========================================
// 4. ACTUALIZAR UN CLIENTE - UPDATE
// ==========================================
export const actualizarCliente = async (req, res) => {
    try {
        const { id } = req.params
        const { nombre, rut, edad } = req.body
        const clienteActualizado = await Cliente.findByIdAndUpdate(
            id,
            {
                nombre,
                rut,
                edad
            },
            {
                new: true,
                runValidators: true
            }
        )
        if (!clienteActualizado) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            })
        }
        res.status(200).json({
            mensaje: "Cliente actualizado correctamente",
            cliente: clienteActualizado
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            mensaje: "Error al actualizar el cliente",
            error: error.message
        })
    }
}
// ==========================================
// 5. ELIMINAR UN CLIENTE - DELETE
// ==========================================
export const eliminarCliente = async (req, res) => {
    try {
        const { id } = req.params
        const clienteEliminado = await Cliente.findByIdAndDelete(id)
        if (!clienteEliminado) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            })
        }
        res.status(200).json({
            mensaje: "Cliente eliminado correctamente",
            cliente: clienteEliminado
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            mensaje: "Error al eliminar el cliente",
            error: error.message
        })
    }
}