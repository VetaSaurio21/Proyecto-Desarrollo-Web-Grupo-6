
import app from './app.js'
import { connectDB } from './db.js'

const iniciarServidor = async () => {
  try {
    await connectDB()

    const PORT = process.env.PORT || 4000

    app.listen(PORT, () => {
      console.log(`Servidor funcionando en el puerto ${PORT}`)
    })
  } catch (error) {
    console.error('Error al iniciar el servidor:', error.message)
    process.exit(1)
  }
}

iniciarServidor()
