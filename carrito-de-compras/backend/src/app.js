import express from 'express'
import morgan from 'morgan'
import rutas from './routes/routes.js'
import cors from 'cors'

const app = express()
app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())
app.use(morgan('dev'))
app.use("/api",rutas)

export default app