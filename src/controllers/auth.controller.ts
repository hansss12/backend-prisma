import { prisma } from "../config/prisma";
import jwt from "jsonwebtoken";
import * as bcrypt from "bcryptjs";
import type { Request, Response, NextFunction } from "express";
import { ok, fail } from "../utils/response";

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return fail(res, "Invalid credentials", 401);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return fail(res, "Invalid credentials", 401);

    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: "12h" }
    );

    return ok(
      res,
      {
        token,
        user: {
          id: user.id,
          nama: user.nama,
          posisi: user.posisi,
          role: user.role,
          email: user.email,
          photoUrl: user.photoUrl,
        },
      },
      "Login success"
    );
  } catch (err) {
    next(err);
  }
}
