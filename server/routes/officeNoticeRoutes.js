import express
from "express";

import {
  getOfficeNotices,
  createOfficeNotice,
  updateOfficeNotice,
  deleteOfficeNotice,
} from "../controllers/officeNoticeController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router =
  express.Router();

/* PROTECTED */

router.use(protect);

/* GET */

router.get(
  "/",
  getOfficeNotices
);

/* CREATE */

router.post(
  "/",
  createOfficeNotice
);

/* UPDATE */

router.put(
  "/:id",
  updateOfficeNotice
);

/* DELETE */

router.delete(
  "/:id",
  deleteOfficeNotice
);

export default router;