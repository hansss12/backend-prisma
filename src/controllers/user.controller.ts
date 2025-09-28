import { prisma } from "../config/prisma";
import type { NextFunction, Request, Response } from "express";
import * as bcrypt from "bcryptjs";
import { ok, created, fail } from "../utils/response";

const baseSelect = {
  id: true,
  nama: true,
  posisi: true,
  role: true,
  email: true,
  photoUrl: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function listUsers(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const requesterId = req.user!.id;
    const users = await prisma.user.findMany({
      orderBy: { id: "desc" },
      select: baseSelect,
    });
    const withFlag = users.map((u) => ({ ...u, isSelf: u.id === requesterId }));

    return ok(res, withFlag, "Users fetched");
  } catch (err) {
    return next(err);
  }
}

export async function getUser(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const user = await prisma.user.findUnique({
      where: { id },
      select: baseSelect,
    });
    if (!user) return fail(res, "Not found", 404);
    return ok(res, user, "User fetched");
  } catch (err) {
    return next(err);
  }
}

export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { nama, posisi, role, email, password } = req.body as any;
    const requester = req.user!;
    if (requester.role === "admin" && role === "superadmin") {
      return fail(res, "Admin cannot create superadmin", 403);
    }

    let photoUrl: string | null = null;
    if (req.file) photoUrl = `/uploads/${req.file.filename}`;
    if (role === "superadmin" && photoUrl) {
      return fail(res, "Superadmin must not have photo", 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const createdUser = await prisma.user.create({
      data: { nama, posisi, role, email, passwordHash, photoUrl },
      select: baseSelect,
    });
    return created(res, createdUser, "User created");
  } catch (e: any) {
    if (e?.code === "P2002") return fail(res, "Email already exists", 409);
    return next(e);
  }
}

export async function updateUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const requester = req.user!;
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, photoUrl: true, email: true },
    });
    if (!target) return fail(res, "Not found", 404);

    if (requester.role === "admin" && target.role === "superadmin") {
      return fail(res, "Admin cannot modify superadmin", 403);
    }

    const { nama, posisi, role, email, password } = req.body as any;

    if (requester.role === "admin" && role === "superadmin") {
      return fail(res, "Admin cannot set role=superadmin", 403);
    }

    let photoUrl = target.photoUrl ?? null;
    if (req.file) photoUrl = `/uploads/${req.file.filename}`;

    const finalRole = (role ?? target.role) as "superadmin" | "admin";
    if (finalRole === "superadmin" && (req.file || photoUrl)) {
      photoUrl = null;
    }

    const data: any = { photoUrl };
    if (nama) data.nama = nama;
    if (posisi) data.posisi = posisi;
    if (email) data.email = email;
    if (typeof finalRole === "string") data.role = finalRole;
    if (password) data.passwordHash = await bcrypt.hash(password, 10);

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: baseSelect,
    });
    return ok(res, updated, "User updated");
  } catch (e: any) {
    if (e?.code === "P2002") return fail(res, "Email already exists", 409);
    return next(e);
  }
}

export async function deleteUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const requester = req.user!;
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });
    if (!target) return fail(res, "Not found", 404);

    if (requester.role === "admin" && target.role === "superadmin") {
      return fail(res, "Admin cannot delete superadmin", 403);
    }

    await prisma.user.delete({ where: { id } });
    return ok(res, null, "User deleted", 200);
  } catch (e) {
    return next(e);
  }
}
