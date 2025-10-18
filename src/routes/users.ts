import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET /api/users/profile - Ruta protegida
router.get('/profile', authMiddleware, UserController.getProfile);

// GET /api/users - Ruta protegida
router.get('/', authMiddleware, UserController.getAllUsers);

// PATCH /api/users/profile - Actualizar perfil
router.patch('/profile', authMiddleware, UserController.updateProfile);

// POST /api/users/change-password - Cambiar contraseña
router.post('/change-password', authMiddleware, UserController.changePassword);

export default router;