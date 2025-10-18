// src/controllers/authController.ts
import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { PasswordUtils } from '../utils/password';
import { JWTUtils } from '../utils/jwt';
import { User, UserLogin } from '../types/User';
import { recordEvent } from '../mongo/authEvents';

export class AuthController {
  // Registro de usuario
  static async register(req: Request, res: Response) {
    try {
      const { email, password, nombre }: User = req.body;

      // Validar datos
      if (!email || !password || !nombre) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios' });
      }

      // Verificar si el usuario ya existe
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'El usuario ya existe' });
      }

      // Encriptar password
      const hashedPassword = await PasswordUtils.hash(password);

      // Crear usuario
      const newUser = await UserModel.create({
        email,
        password: hashedPassword,
        nombre
      });

      res.status(201).json({
        message: 'Usuario creado exitosamente',
        user: newUser
      });

    } catch (error) {
      console.error('Error en registro:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  // Login de usuario
  static async login(req: Request, res: Response) {
    try {
      const { email, password }: UserLogin = req.body;

      // Validar datos
      if (!email || !password) {
        return res.status(400).json({ error: 'Email y password son obligatorios' });
      }

      // Registrar intento de login (no bloqueante)
      try {
        await recordEvent({
          event: 'LOGIN_ATTEMPT',
          context: { ip: req.ip, email },
          ts: new Date()
        });
      } catch (e) {
        console.error('No se pudo registrar LOGIN_ATTEMPT:', e);
      }

      // Buscar usuario
      const user = await UserModel.findByEmail(email);
      if (!user) {
        try {
          await recordEvent({
            event: 'LOGIN_FAIL',
            result: 'FAIL',
            context: { ip: req.ip, email, reason: 'user_not_found' },
            ts: new Date()
          });
        } catch (e) {
          console.error('No se pudo registrar LOGIN_FAIL (user_not_found):', e);
        }
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      // Verificar password
      const isValidPassword = await PasswordUtils.verify(password, user.password);
      if (!isValidPassword) {
        try {
          await recordEvent({
            userId: user.id,
            event: 'LOGIN_FAIL',
            result: 'FAIL',
            context: { ip: req.ip, email, reason: 'invalid_password' },
            ts: new Date()
          });
        } catch (e) {
          console.error('No se pudo registrar LOGIN_FAIL (invalid_password):', e);
        }
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      // Generar token
      const token = JWTUtils.generateToken({
        id: user.id,
        email: user.email,
        nombre: user.nombre
      });

      // Actualizar metadata de login en Postgres (no bloqueante)
      try {
        await UserModel.recordSuccessfulLogin(user.id as number, req.ip);
      } catch (e) {
        console.error('No se pudo registrar metadata de login en Postgres:', e);
      }

      // Registrar login exitoso
      try {
        await recordEvent({
          userId: user.id,
          event: 'LOGIN_SUCCESS',
          result: 'SUCCESS',
          context: { ip: req.ip, email },
          ts: new Date()
        });
      } catch (e) {
        console.error('No se pudo registrar LOGIN_SUCCESS:', e);
      }

      res.json({
        message: 'Login exitoso',
        token,
        user: {
          id: user.id,
          email: user.email,
          nombre: user.nombre
        }
      });

    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
}