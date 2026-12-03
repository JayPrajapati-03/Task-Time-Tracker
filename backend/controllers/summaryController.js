import Task from "../models/Task.js";
import TimeLog from "../models/TimeLog.js";
import asyncHandler from "../utils/asyncHandler.js";

// @desc    Get current day productivity summary
// @route   GET /api/summary/daily?tzOffsetMinutes=-330
// @access  Private
export const getDailySummary = asyncHandler(async (req, res) => {
  // Optional client timezone offset in minutes (e.g., IST is -330 from JS getTimezoneOffset())
  const tzOffsetMinutes = Number(req.query.tzOffsetMinutes) || 0;

  const nowUtc = new Date();
  const localNow = new Date(nowUtc.getTime() - tzOffsetMinutes * 60 * 1000);
  const startOfLocalDay = new Date(
    Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), localNow.getUTCDate(), 0, 0, 0, 0)
  );
  const endOfLocalDay = new Date(
    Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), localNow.getUTCDate(), 23, 59, 59, 999)
  );

  // Convert local day boundaries back to UTC for MongoDB query
  const startUtc = new Date(startOfLocalDay.getTime() + tzOffsetMinutes * 60 * 1000);
  const endUtc = new Date(endOfLocalDay.getTime() + tzOffsetMinutes * 60 * 1000);

  // 1. Time logs started today
  const todaysLogs = await TimeLog.find({
    user: req.user._id,
    startTime: { $gte: startUtc, $lte: endUtc },
  }).populate("task", "title status");

  let totalTrackedSecondsToday = 0;
  const workedTaskMap = new Map();

  for (const log of todaysLogs) {
    const seconds =
      log.endTime !== null
        ? log.durationSeconds
        : Math.max(0, Math.floor((Date.now() - log.startTime.getTime()) / 1000));

    totalTrackedSecondsToday += seconds;

    if (log.task) {
      const id = log.task._id.toString();
      const prev = workedTaskMap.get(id) || {
        _id: log.task._id,
        title: log.task.title,
        status: log.task.status,
        secondsToday: 0,
      };
      prev.secondsToday += seconds;
      workedTaskMap.set(id, prev);
    }
  }

  // 2. All user tasks for status breakdown
  const allTasks = await Task.find({ user: req.user._id }).lean();

  const completedToday = allTasks.filter(
    (t) =>
      t.status === "Completed" &&
      t.completedAt &&
      t.completedAt >= startUtc &&
      t.completedAt <= endUtc
  );

  const inProgressTasks = allTasks.filter((t) => t.status === "In Progress");
  const pendingTasks = allTasks.filter((t) => t.status === "Pending");

  res.status(200).json({
    success: true,
    summary: {
      date: startOfLocalDay.toISOString().split("T")[0],
      totalTrackedSecondsToday,
      tasksWorkedOnToday: Array.from(workedTaskMap.values()),
      completedTodayCount: completedToday.length,
      completedTodayTasks: completedToday,
      inProgressCount: inProgressTasks.length,
      pendingCount: pendingTasks.length,
      inProgressTasks,
      pendingTasks,
    },
  });
});