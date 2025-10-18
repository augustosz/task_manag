import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { TaskModel, Task } from '../models/Task';

export class TaskController {
  static async list(req: AuthRequest, res: Response) {
    try {
      const userId = Number(req.user.id);
      const limit = Number(req.query.limit ?? 50);
      const offset = Number(req.query.offset ?? 0);
      const tasks = await TaskModel.listForUser(userId, limit, offset);
      res.json(tasks);
    } catch (e) {
      console.error('error al listar tareas', e);
      res.status(500).json({ error: 'error interno del servidor' });
    }
  }

  static async create(req: AuthRequest, res: Response) {
    try {
      const userId = Number(req.user.id);
      const { title, description, status, priority, due_date }: Partial<Task> = req.body;
      if (!title) return res.status(400).json({ error: 'title es requerido' });
      const created = await TaskModel.create({
        owner_id: userId,
        title,
        description: description ?? null,
        status: (status as any) ?? 'todo',
        priority: (priority as any) ?? 'medium',
        due_date: due_date ? new Date(due_date as any) : null,
      });
      res.status(201).json(created);
    } catch (e) {
      console.error('error al crear tarea', e);
      res.status(500).json({ error: 'error interno del servidor' });
    }
  }

  static async getById(req: AuthRequest, res: Response) {
    try {
      const userId = Number(req.user.id);
      const id = Number(req.params.id);
      const task = await TaskModel.findByIdForOwner(id, userId);
      if (!task) return res.status(404).json({ error: 'tarea no encontrada' });
      res.json(task);
    } catch (e) {
      console.error('error al obtener tarea', e);
      res.status(500).json({ error: 'error interno del servidor' });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const userId = Number(req.user.id);
      const id = Number(req.params.id);
      const patch: Partial<Task> = {};
      const allowed = ['title','description','status','priority','due_date'] as const;
      for (const key of allowed) if (key in req.body) (patch as any)[key] = req.body[key];
      if ('due_date' in patch && patch.due_date) (patch as any).due_date = new Date(patch.due_date as any);
      const updated = await TaskModel.updateForOwner(id, userId, patch);
      if (!updated) return res.status(404).json({ error: 'tarea no encontrada' });
      res.json(updated);
    } catch (e) {
      console.error('error al actualizar tarea', e);
      res.status(500).json({ error: 'error interno del servidor' });
    }
  }

  static async remove(req: AuthRequest, res: Response) {
    try {
      const userId = Number(req.user.id);
      const id = Number(req.params.id);
      const ok = await TaskModel.removeForOwner(id, userId);
      if (!ok) return res.status(404).json({ error: 'tarea no encontrada' });
      res.json({ message: 'tarea eliminada' });
    } catch (e) {
      console.error('error al eliminar tarea', e);
      res.status(500).json({ error: 'error interno del servidor' });
    }
  }
}
