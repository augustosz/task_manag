import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => res.redirect('/login'));
router.get('/login', (req, res) => res.render('auth/login', { title: 'Login', hideNavbar: true }));
router.get('/dashboard', (req, res) => res.render('dashboard/index', { title: 'Dashboard' }));
router.get('/tasks/new', (req, res) => res.render('tasks/form', { title: 'Nueva tarea', mode: 'create' }));
router.get('/tasks/:id/edit', (req, res) => res.render('tasks/form', { title: 'Editar tarea', mode: 'edit', taskId: req.params.id }));
router.get('/profile', (req, res) => res.render('users/profile', { title: 'Perfil' }));
router.get('/change-password', (req, res) => res.render('users/change-password', { title: 'Cambiar contraseña' }));

export default router;
