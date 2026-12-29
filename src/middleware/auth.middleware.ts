import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User, type UserRole } from "../modules/users/user.model.js";

interface JwtPayload {
  userId: string;
  role: UserRole;
}

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Not authorized. Missing or invalid Bearer token.",
      });
      return;
    }

    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET;

    if (!token || !secret) {
      res.status(401).json({
        success: false,
        message: "Not authorized.",
      });
      return;
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;
    const user = await User.findById(decoded.userId).select("role");

    if (!user) {
      res.status(401).json({
        success: false,
        message: "User belonging to this token no longer exists.",
      });
      return;
    }

    req.user = {
      userId: String(user._id),
      role: user.role,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Not authorized. Token is invalid or expired.",
    });
  }
};

export const authorize =
  (...allowedRoles: UserRole[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not authorized.",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Forbidden. You do not have permission for this action.",
      });
      return;
    }

    next();
  };
