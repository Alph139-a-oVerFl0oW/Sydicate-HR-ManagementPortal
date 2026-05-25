import express from "express";
import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";
import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";

const router = express.Router();

router.get(
  "/",
  protect,
  getEmployees
);

router.get(
  "/:id",
  protect,
  getEmployee
);

router.post(
  "/",
  protect,
  adminOnly,
  createEmployee
);

router.put(
  "/:id",
  protect,
  adminOnly,
  updateEmployee
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteEmployee
);

export default router;