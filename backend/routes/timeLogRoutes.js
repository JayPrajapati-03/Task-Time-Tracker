import express from "express";
import {
  startTimer,
  stopTimer,
  getTimeLogs,
  getActiveTimers,
  deleteTimeLog,
} from "../controllers/timeLogController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getTimeLogs);
router.get("/active", getActiveTimers);
router.post("/start/:taskId", startTimer);
router.post("/stop/:logId", stopTimer);
router.delete("/:logId", deleteTimeLog);

export default router;