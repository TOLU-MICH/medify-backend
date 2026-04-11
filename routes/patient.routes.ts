import { Router } from "express";
import {
  createPatient,
  deletePatient,
  editPatient,
  getAllPatients,
  getAssignedPatients,
  getPatient,
} from "../controller/patient.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = Router();
router.get("/admin/patients", authenticate, authorize("admin"), getAllPatients);
router.get("/assign/patients", authenticate, authorize("admin", "doctor", "nurse"), getAssignedPatients);
router.get("/patient/:id", authenticate, authorize("admin", "doctor", "nurse"), getPatient);
router.post("/admin/patient", authenticate, authorize("admin"), createPatient);
router.patch("/admin/patient/:id", authenticate, authorize("admin"), editPatient);
router.delete("/admin/patient/:id", authenticate, authorize("admin"), deletePatient);

export default router;
