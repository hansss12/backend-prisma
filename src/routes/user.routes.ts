import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { onlySuperadmin } from "../middleware/rbac";
import { uploadPhoto } from "../middleware/upload";
import { validateBody } from "../middleware/validate";
import { baseUserSchema, updateUserSchema } from "../schemas/user.schema";
import {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/user.controller";

const router = Router();
router.use(requireAuth, onlySuperadmin);

router.get("/", listUsers);
router.get("/:id", getUser);

router.post(
  "/",
  uploadPhoto.single("photo"),
  validateBody(baseUserSchema),
  createUser
);
router.patch(
  "/:id",
  uploadPhoto.single("photo"),
  validateBody(updateUserSchema),
  updateUser
);
router.delete("/:id", deleteUser);

export default router;
