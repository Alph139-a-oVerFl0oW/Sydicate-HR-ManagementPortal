import express from "express";

import {
  getLeaves,
  getMyLeaveRequests,
  createLeave,
  updateLeave,
  deleteLeave,
} from "../controllers/leaveController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router =
  express.Router();

/* EMPLOYEE ROUTES */

router.get(
  "/my-requests",
  protect,
  getMyLeaveRequests
);

router.post(
  "/",
  protect,
  createLeave
);

router.put(
  "/:id",
  protect,
  updateLeave
);

router.delete(
  "/:id",
  protect,
  deleteLeave
);

/* ADMIN ROUTES */

router.get(
  "/",
  protect,
  adminOnly,
  getLeaves
);


export default router;