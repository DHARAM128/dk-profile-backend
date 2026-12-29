import { Router } from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "./project.controller.js";
import { authorize, protect } from "../../middleware/auth.middleware.js";

const router = Router();

// All project routes require authentication
router.use(protect);

router.post("/", createProject);
router.get("/", getProjects);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", authorize("admin"), deleteProject);

export default router;
