import type { Request, Response, NextFunction } from "express";

export function onlySuperadmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (req.user?.role !== "superadmin") {
    return res.status(403).json({ message: "Forbidden: superadmin only" });
  }
  next();
}

export function adminOrSuperadmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.user || !["admin", "superadmin"].includes(req.user.role)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}
