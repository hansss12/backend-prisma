import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";
const prisma = new PrismaClient();

async function main() {
  const pwd = await bcrypt.hash("Superadmin123!", 10);
  await prisma.user.upsert({
    where: { email: "root@company.com" },
    update: {},
    create: {
      nama: "Root",
      posisi: "Owner",
      role: "superadmin",
      email: "root@company.com",
      passwordHash: pwd,
      photoUrl: null,
    },
  });
  console.log("Seed done.");
}

main().finally(() => prisma.$disconnect());
