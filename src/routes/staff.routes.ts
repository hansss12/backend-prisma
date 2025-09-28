import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { adminOrSuperadmin } from "../middleware/rbac";
import { uploadPhoto } from "../middleware/upload";
import { validateBody } from "../middleware/validate";
import { baseUserSchema, updateUserSchema } from "../schemas/user.schema";
import {
  listPegawai,
  createPegawai,
  updatePegawai,
  deletePegawai,
} from "../controllers/staff.controller";

const router = Router();
router.use(requireAuth, adminOrSuperadmin);

router.get("/", listPegawai);
router.post(
  "/",
  uploadPhoto.single("photo"),
  validateBody(baseUserSchema.omit({ role: true })),
  createPegawai
);
router.patch(
  "/:id",
  uploadPhoto.single("photo"),
  validateBody(updateUserSchema.omit({ role: true })),
  updatePegawai
);
router.delete("/:id", deletePegawai);

export default router;
