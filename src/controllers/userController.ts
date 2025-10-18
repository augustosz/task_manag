import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import { UserModel } from "../models/User";
import { PasswordUtils } from "../utils/password";

export class UserController {
    static async getProfile(req: AuthRequest, res: Response) {
        try {
            const user = await UserModel.findByEmail(req.user.email);

            if (!user) {
                return res.status(404).json({ error: 'perfil no encontrado' });
            }

            res.json({
                id: user.id,
                nombre: user.nombre,
                email: user.email,
                created_at: user.created_at
            });
        } catch (error) {
            console.error('error al obtener el perfil', error);
            res.status(500).json({ error: 'error interno del servidor' });
        }
    }

    static async getAllUsers(req: AuthRequest, res: Response) {
        try {
            const users = await UserModel.findAll();
            res.json(users);
        } catch (error) {
            console.error('error al obtener usuariosss', error);
            res.status(500).json({error: 'error interno del servidor'});
        }
    }

    static async updateProfile(req: AuthRequest, res: Response) {
        try {
            const userId = Number(req.user.id);
            const { nombre } = req.body as { nombre?: string };
            if (!nombre) return res.status(400).json({ error: 'nombre es requerido' });
            const updated = await UserModel.updateProfile(userId, nombre);
            if (!updated) return res.status(404).json({ error: 'usuario no encontrado' });
            res.json({ message: 'perfil actualizado', user: updated });
        } catch (error) {
            console.error('error al actualizar perfil', error);
            res.status(500).json({ error: 'error interno del servidor' });
        }
    }

    static async changePassword(req: AuthRequest, res: Response) {
        try {
            const userId = Number(req.user.id);
            const { currentPassword, newPassword } = req.body as { currentPassword?: string; newPassword?: string };
            if (!currentPassword || !newPassword) return res.status(400).json({ error: 'currentPassword y newPassword son requeridos' });
            // obtener usuario actual para verificar contraseña
            const me = await UserModel.findByEmail(req.user.email);
            if (!me) return res.status(404).json({ error: 'usuario no encontrado' });
            const ok = await PasswordUtils.verify(currentPassword, me.password);
            if (!ok) return res.status(401).json({ error: 'contraseña actual incorrecta' });
            const hash = await PasswordUtils.hash(newPassword);
            const done = await UserModel.updatePassword(userId, hash);
            if (!done) return res.status(500).json({ error: 'no se pudo actualizar la contraseña' });
            res.json({ message: 'contraseña actualizada' });
        } catch (error) {
            console.error('error al cambiar contraseña', error);
            res.status(500).json({ error: 'error interno del servidor' });
        }
    }
}