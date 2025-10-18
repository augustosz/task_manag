import { Request, Response, NextFunction } from "express";
import { JWTUtils } from "../utils/jwt";

export interface AuthRequest extends Request{
  user?: any
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) =>{
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({error: 'token no enviado'});
    }

    const decoded = JWTUtils.verifyToken(token);
    if (!decoded) {
      return res.status(401).json({error: 'token invalido'})
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({eror: 'error de autenticación'});
  }
}