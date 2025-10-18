// src/utils/jwt.ts
import jwt from 'jsonwebtoken';

export class JWTUtils {
  private static secret = process.env.JWT_SECRET || 'fallback_secret';

  // Generar token
  static generateToken(payload: object): string {
    return jwt.sign(payload, this.secret, { expiresIn: '24h' });
  }

  // Verificar token
  static verifyToken(token: string): any {
    try {
      return jwt.verify(token, this.secret);
    } catch (error) {
      return null;
    }
  }
}