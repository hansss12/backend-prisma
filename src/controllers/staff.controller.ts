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

export async function listPegawai(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const requesterId = req.user!.id;
    const data = await prisma.user.findMany({
      where: { role: "admin" },
      orderBy: { id: "desc" },
      select: baseSelect,
    });
    const withFlag = data.map((d) => ({ ...d, isSelf: d.id === requesterId }));
    return ok(res, withFlag, "Pegawai fetched");
  } catch (e) {
    return next(e);
  }
}

export async function createPegawai(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { nama, posisi, email, password } = req.body as any;
    if (!req.file) {
      return fail(res, "Pegawai must have photo (jpg/jpeg ≤300KB)", 400);
    }
    const photoUrl = `/uploads/${req.file.filename}`;
    const passwordHash = await bcrypt.hash(password, 10);

    const createdStaff = await prisma.user.create({
      data: { nama, posisi, role: "admin", email, passwordHash, photoUrl },
      select: baseSelect,
    });
    return created(res, createdStaff, "Pegawai created");
  } catch (e: any) {
    if (e?.code === "P2002") return fail(res, "Email already exists", 409);
    return next(e);
  }
}

export async function updatePegawai(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, photoUrl: true },
    });
    if (!target || target.role !== "admin") {
      return fail(res, "Pegawai not found", 404);
    }

    const { nama, posisi, email, password } = req.body as any;

    let photoUrl = target.photoUrl;
    if (req.file) photoUrl = `/uploads/${req.file.filename}`;

    const data: any = { photoUrl };
    if (nama) data.nama = nama;
    if (posisi) data.posisi = posisi;
    if (email) data.email = email;
    if (password) data.passwordHash = await bcrypt.hash(password, 10);

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: baseSelect,
    });
    return ok(res, updated, "Pegawai updated");
  } catch (e: any) {
    if (e?.code === "P2002") return fail(res, "Email already exists", 409);
    return next(e);
  }
}

export async function deletePegawai(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });
    if (!target || target.role !== "admin") {
      return fail(res, "Pegawai not found", 404);
    }

    await prisma.user.delete({ where: { id } });
    return ok(res, null, "Pegawai deleted", 200);
  } catch (e) {
    return next(e);
  }
}
