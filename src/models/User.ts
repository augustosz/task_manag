// src/models/User.ts
import pool from '../config/database';
import { User, UserResponse } from '../types/User';

export class UserModel {
  // Crear usuario
  static async create(user: User): Promise<UserResponse> {
    const query = 'INSERT INTO usuarios (email, password, nombre) VALUES ($1, $2, $3) RETURNING id, email, nombre, created_at';
    const values = [user.email, user.password, user.nombre];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Buscar usuario por email
  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM usuarios WHERE email = $1';
    const result = await pool.query(query, [email]);
    
    return result.rows[0] || null;
  }

  // Obtener todos los usuarios (sin password)
  static async findAll(): Promise<UserResponse[]> {
    const query = 'SELECT id, email, nombre, created_at FROM usuarios';
    const result = await pool.query(query);
    
    return result.rows;
  }

  // Actualizar perfil (por ahora solo nombre)
  static async updateProfile(userId: number, nombre?: string): Promise<UserResponse | null> {
    if (!nombre) return null;
    const q = 'UPDATE usuarios SET nombre = $1 WHERE id = $2 RETURNING id, email, nombre, created_at';
    const r = await pool.query(q, [nombre, userId]);
    return r.rows[0] || null;
  }

  // Cambiar contraseña
  static async updatePassword(userId: number, passwordHash: string): Promise<boolean> {
    const q = 'UPDATE usuarios SET password = $1 WHERE id = $2';
    const r = await pool.query(q, [passwordHash, userId]);
    return (r.rowCount ?? 0) > 0;
  }

  // Registrar login exitoso (último acceso y contador)
  static async recordSuccessfulLogin(userId: number, ip: string | undefined) {
    const q = 'UPDATE usuarios SET last_login_at = now(), last_login_ip = $1, login_count = COALESCE(login_count,0) + 1 WHERE id = $2';
    await pool.query(q, [ip ?? null, userId]);
  }
}