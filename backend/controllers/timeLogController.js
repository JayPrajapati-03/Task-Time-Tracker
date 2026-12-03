import Task from "../models/Task.js";
import TimeLog from "../models/TimeLog.js";
import asyncHandler from "../utils/asyncHandler.js";

// @desc    Start timer on a task
// @route   POST /api/timelogs/start/:taskId
// @access  Private
export const startTimer = asyncHandler(async (req, res) => {
  const { taskId } = req.params;

  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }
  if (task.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Forbidden: you do not own this task");
  }
  if (task.status === "Completed") {
    res.status(400);
    throw new Error("Cannot start timer on a completed task");
  }

  // Enforce only ONE running timer per user across all tasks
  const activeTimer = await TimeLog.findOne({
    user: req.user._id,
    endTime: null,
  }).populate("task", "title");

  if (activeTimer) {
    res.status(409);
    throw new Error(
      `Timer is already running on "${activeTimer.task?.title || "another task"}". Stop it first.`
    );
  }

  let timeLog;
  try {
    timeLog = await TimeLog.create({
      user: req.user._id,
      task: task._id,
      startTime: new Date(),
    });
  } catch (err) {
    if (err.code === 11000) {
      res.status(409);
      throw new Error("A timer is already running. Stop it first.");
    }
    throw err;
  }

  // Automatically move Pending task to In Progress when work starts
  if (task.status === "Pending") {
    task.status = "In Progress";
    await task.save();
  }

  res.status(201).json({ success: true, timeLog, taskStatus: task.status });
});

// @desc    Stop an active timer
// @route   POST /api/timelogs/stop/:logId
// @access  Private
export const stopTimer = asyncHandler(async (req, res) => {
  const timeLog = await TimeLog.findById(req.params.logId);

  if (!timeLog) {
    res.status(404);
    throw new Error("Time log not found");
  }
  if (timeLog.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Forbidden: you do not own this time log");
  }
  if (timeLog.endTime !== null) {
    res.status(400);
    throw new Error("Timer is already stopped");
  }

  const endTime = new Date();
  const durationSeconds = Math.max(
    1,
    Math.floor((endTime.getTime() - timeLog.startTime.getTime()) / 1000)
  );

  timeLog.endTime = endTime;
  timeLog.durationSeconds = durationSeconds;
  await timeLog.save();

  res.status(200).json({ success: true, timeLog });
});

// @desc    Get all time logs for logged-in user (paginated, including active ones)
// @route   GET /api/timelogs?page=1&limit=20
// @access  Private
export const getTimeLogs = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.taskId) {
    filter.task = req.query.taskId;
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    TimeLog.find(filter)
      .populate("task", "title status")
      .sort({ startTime: -1 })
      .skip(skip)
      .limit(limit),
    TimeLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    logs,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    hasMore: skip + logs.length < total,
  });
});

// @desc    Get currently active timers for logged-in user
// @route   GET /api/timelogs/active
// @access  Private
export const getActiveTimers = asyncHandler(async (req, res) => {
  const activeLogs = await TimeLog.find({
    user: req.user._id,
    endTime: null,
  }).populate("task", "title status");

  res.status(200).json({ success: true, activeLogs });
});

// @desc    Delete a time log
// @route   DELETE /api/timelogs/:logId
// @access  Private
export const deleteTimeLog = asyncHandler(async (req, res) => {
  const timeLog = await TimeLog.findById(req.params.logId);

  if (!timeLog) {
    res.status(404);
    throw new Error("Time log not found");
  }
  if (timeLog.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Forbidden: you do not own this time log");
  }

  await timeLog.deleteOne();

  res.status(200).json({ success: true, message: "Time log deleted" });
});

// @desc    Update start and end time of a stopped time log
// @route   PUT /api/timelogs/:logId
// @access  Private
export const updateTimeLog = asyncHandler(async (req, res) => {
  const timeLog = await TimeLog.findById(req.params.logId);

  if (!timeLog) {
    res.status(404);
    throw new Error("Time log not found");
  }
  if (timeLog.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Forbidden: you do not own this time log");
  }
  if (timeLog.endTime === null) {
    res.status(400);
    throw new Error("Running time logs cannot be edited");
  }

  const { startTime, endTime } = req.body;
  if (!startTime || !endTime) {
    res.status(400);
    throw new Error("Both startTime and endTime are required");
  }

  const parsedStart = new Date(startTime);
  const parsedEnd = new Date(endTime);

  if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime())) {
    res.status(400);
    throw new Error("Invalid startTime or endTime date");
  }

  const now = new Date();
  if (parsedStart > now || parsedEnd > now) {
    res.status(400);
    throw new Error("Start and end times cannot be in the future");
  }

  if (parsedEnd <= parsedStart) {
    res.status(400);
    throw new Error("End time must be after start time");
  }

  timeLog.startTime = parsedStart;
  timeLog.endTime = parsedEnd;
  timeLog.durationSeconds = Math.max(
    1,
    Math.floor((parsedEnd.getTime() - parsedStart.getTime()) / 1000)
  );

  await timeLog.save();

  res.status(200).json({ success: true, timeLog });
});