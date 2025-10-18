import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', TaskController.list);
router.post('/', TaskController.create);
router.get('/:id', TaskController.getById);
router.patch('/:id', TaskController.update);
router.delete('/:id', TaskController.remove);

export default router;
