import express from 'express';
import dotenv from 'dotenv';
import userRoutes from './routes/users';
import authRoutes from './routes/auth';
import cors from 'cors';
import { connectMongo } from './config/mongo';
import tasksRoutes from './routes/tasks';
import path from 'path';
import pagesRoutes from './routes/pages';
// Use require to avoid missing type declarations error
// eslint-disable-next-line @typescript-eslint/no-var-requires
const swaggerUi = require('swagger-ui-express');
import { openapiSpec } from './docs/openapi';

dotenv.config();

const app = express();
const PORT = process.env.PORT;

//middlewares
app.use(cors());
app.use(express.json());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(express.static(path.join(__dirname, '..', 'public')));

//rutas
app.use('/api/users',userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', tasksRoutes);

// páginas (SSR con EJS)
app.use('/', pagesRoutes);

// documentación OpenAPI/Swagger
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
app.get('/docs.json', (req, res) => res.json(openapiSpec));

// iniciar servidor después de conectar a MongoDB (si URI existe)
(async () => {
    const mongoUri = process.env.MONGODB_URI;
    if (mongoUri) {
        try {
            await connectMongo(mongoUri);
        } catch (err) {
            console.error('No se pudo conectar a MongoDB:', err);
        }
    }
    app.listen(PORT, ()=>{
        console.log(`servidor funcionando en el puerto ${PORT}`);
    });
})();