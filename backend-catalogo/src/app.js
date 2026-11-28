import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import productoRoutes from './routes/productoRoutes.js';
import categoriaRoutes from './routes/categoriaRoutes.js';

// Creamos la aplicación Express.
const app = express();

// Permitimos solicitudes desde el frontend React durante el desarrollo.
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173'
  ]
}));

// Permitimos que Express interprete solicitudes con contenido JSON.
app.use(express.json());

// Mostramos en la terminal las solicitudes HTTP recibidas.
app.use(morgan('dev'));

// Ruta temporal para comprobar que el backend funciona.
app.get('/api', (req, res) => {
  res.status(200).json({
    mensaje: 'API del catálogo funcionando correctamente'
  });
});

// Registramos las rutas de productos bajo el prefijo /api.
app.use('/api', productoRoutes);

// Registramos las rutas para administrar categorías.
app.use('/api', categoriaRoutes);

// Exportamos la aplicación para utilizarla desde index.js.
export default app;
