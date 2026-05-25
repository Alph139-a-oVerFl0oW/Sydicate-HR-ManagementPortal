import express from "express";

import {
  getDailyTasks,
  createDailyTask,
  updateDailyTask,
  deleteDailyTask,
} from "../controllers/dailyTaskController.js";

const router = express.Router();

router.get(
  "/",
  getDailyTasks
);

router.post(
  "/",
  createDailyTask
);

router.put(
  "/:id",
  updateDailyTask
);

router.delete(
  "/:id",
  deleteDailyTask
);

export default router;