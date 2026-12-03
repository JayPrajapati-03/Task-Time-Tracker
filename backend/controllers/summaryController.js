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

  // 1. Time logs that overlap with today (including sessions started before midnight or still running)
  const todaysLogs = await TimeLog.find({
    user: req.user._id,
    startTime: { $lte: endUtc },
    $or: [{ endTime: null }, { endTime: { $gte: startUtc } }],
  }).populate("task", "title status");

  let totalTrackedSecondsToday = 0;
  const workedTaskMap = new Map();
  const nowMs = nowUtc.getTime();
  const startMs = startUtc.getTime();
  const endMs = endUtc.getTime();

  for (const log of todaysLogs) {
    const effectiveStart = Math.max(log.startTime.getTime(), startMs);
    const effectiveEnd = Math.min(
      log.endTime !== null ? log.endTime.getTime() : nowMs,
      endMs
    );
    const seconds = Math.max(0, Math.floor((effectiveEnd - effectiveStart) / 1000));

    if (seconds === 0 && log.endTime !== null) continue;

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

// @desc    Get last 7 days productivity summary (timezone-aware, splits midnight sessions)
// @route   GET /api/summary/weekly?tzOffsetMinutes=-330
// @access  Private
export const getWeeklySummary = asyncHandler(async (req, res) => {
  const tzOffsetMinutes = Number(req.query.tzOffsetMinutes) || 0;
  const nowUtc = new Date();
  const nowMs = nowUtc.getTime();
  const localNow = new Date(nowMs - tzOffsetMinutes * 60 * 1000);

  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const dayLocal = new Date(
      Date.UTC(
        localNow.getUTCFullYear(),
        localNow.getUTCMonth(),
        localNow.getUTCDate() - i,
        0,
        0,
        0,
        0
      )
    );
    const dayStartMs = dayLocal.getTime() + tzOffsetMinutes * 60 * 1000;
    const dayEndMs = dayStartMs + 24 * 60 * 60 * 1000 - 1;

    days.push({
      date: dayLocal.toISOString().split("T")[0],
      label: weekdayNames[dayLocal.getUTCDay()],
      dayStartMs,
      dayEndMs,
      seconds: 0,
    });
  }

  const weekStartUtc = new Date(days[0].dayStartMs);
  const weekEndUtc = new Date(days[days.length - 1].dayEndMs);

  const logs = await TimeLog.find({
    user: req.user._id,
    startTime: { $lte: weekEndUtc },
    $or: [{ endTime: null }, { endTime: { $gte: weekStartUtc } }],
  }).lean();

  for (const log of logs) {
    const logStartMs = new Date(log.startTime).getTime();
    const logEndMs = log.endTime !== null ? new Date(log.endTime).getTime() : nowMs;

    for (const day of days) {
      const effectiveStart = Math.max(logStartMs, day.dayStartMs);
      const effectiveEnd = Math.min(logEndMs, day.dayEndMs);
      if (effectiveEnd > effectiveStart) {
        day.seconds += Math.floor((effectiveEnd - effectiveStart) / 1000);
      }
    }
  }

  const resultDays = days.map(({ date, label, seconds }) => ({
    date,
    label,
    seconds,
  }));

  const totalSeconds = resultDays.reduce((sum, d) => sum + d.seconds, 0);
  const dailyAverageSeconds = Math.round(totalSeconds / 7);

  res.status(200).json({
    success: true,
    weekly: {
      days: resultDays,
      totalSeconds,
      dailyAverageSeconds,
    },
  });
});