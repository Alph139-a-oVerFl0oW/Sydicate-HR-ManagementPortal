import express from "express";

import {
  getOfficeSetup,
  updateOfficeSetup,
} from "../controllers/officeSetupController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getOfficeSetup);

router.put("/", protect, adminOnly, updateOfficeSetup);

export default router;