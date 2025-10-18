// src/models/Task.ts
import pool from '../config/database';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id?: number;
  owner_id: number;
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export class TaskModel {
  static async create(task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) {
    const q = `INSERT INTO tasks (owner_id, title, description, status, priority, due_date)
               VALUES ($1,$2,$3,$4,$5,$6)
               RETURNING id, owner_id, title, description, status, priority, due_date, created_at, updated_at`;
    const v = [task.owner_id, task.title, task.description ?? null, task.status ?? 'todo', task.priority ?? 'medium', task.due_date ?? null];
    const r = await pool.query(q, v);
    return r.rows[0];
  }

  static async findByIdForOwner(id: number, ownerId: number) {
    const q = `SELECT * FROM tasks WHERE id = $1 AND owner_id = $2`;
    const r = await pool.query(q, [id, ownerId]);
    return r.rows[0] || null;
  }

  static async listForUser(userId: number, limit = 50, offset = 0) {
    const q = `SELECT * FROM tasks WHERE owner_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`;
    const r = await pool.query(q, [userId, limit, offset]);
    return r.rows;
  }

  static async updateForOwner(id: number, ownerId: number, patch: Partial<Task>) {
    // Build dynamic set
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;
    for (const [k, val] of Object.entries(patch)) {
      if (!['title','description','status','priority','due_date'].includes(k)) continue;
      fields.push(`${k} = $${idx++}`);
      values.push(val);
    }
    if (fields.length === 0) return this.findByIdForOwner(id, ownerId);
    const q = `UPDATE tasks SET ${fields.join(', ')}, updated_at = now() WHERE id = $${idx} AND owner_id = $${idx+1}
               RETURNING *`;
    values.push(id, ownerId);
    const r = await pool.query(q, values);
    return r.rows[0] || null;
  }

  static async removeForOwner(id: number, ownerId: number) {
    const q = `DELETE FROM tasks WHERE id = $1 AND owner_id = $2 RETURNING id`;
    const r = await pool.query(q, [id, ownerId]);
    return (r?.rowCount ?? 0) > 0;
  }
}
