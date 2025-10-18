// src/utils/password.ts
import bcrypt from 'bcryptjs';

export class PasswordUtils {
  // Encriptar password
  static async hash(password: string): Promise<string> {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
  }

  // Verificar password
  static async verify(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }
}