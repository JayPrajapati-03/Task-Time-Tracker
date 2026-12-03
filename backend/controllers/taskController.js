import { z } from "zod";
import Task from "../models/Task.js";
import TimeLog from "../models/TimeLog.js";
import asyncHandler from "../utils/asyncHandler.js";
import { enhanceTaskWithAI } from "../utils/aiTaskEnhancer.js";

const createTaskSchema = z.object({
  rawInput: z.string().trim().min(2, "Task input is required").max(300),
  description: z.string().trim().max(1000).optional(),
  useAI: z.boolean().optional().default(true),
  status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(150).optional(),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
});

// @desc    Get all tasks for logged-in user (with total time per task)
// @route   GET /api/tasks
// @access  Private
export const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();

  const totals = await TimeLog.aggregate([
    { $match: { user: req.user._id, endTime: { $ne: null } } },
    { $group: { _id: "$task", totalSeconds: { $sum: "$durationSeconds" } } },
  ]);

  const totalMap = new Map(totals.map((t) => [t._id.toString(), t.totalSeconds]));

  const enrichedTasks = tasks.map((task) => ({
    ...task,
    totalSeconds: totalMap.get(task._id.toString()) || 0,
  }));

  res.status(200).json({ success: true, tasks: enrichedTasks });
});

// @desc    Create a task (optionally enhanced by AI)
// @route   POST /api/tasks
// @access  Private
export const createTask = asyncHandler(async (req, res) => {
  const { rawInput, description, useAI, status } = createTaskSchema.parse(req.body);

  let title = rawInput;
  let finalDescription = description || "";
  let aiEnhanced = false;

  if (useAI) {
    const enhanced = await enhanceTaskWithAI(rawInput);
    title = enhanced.title;
    finalDescription = description || enhanced.description;
    aiEnhanced = enhanced.aiEnhanced;
  }

  const taskStatus = status || "Pending";

  const task = await Task.create({
    user: req.user._id,
    title,
    description: finalDescription,
    rawInput,
    status: taskStatus,
    aiEnhanced,
    completedAt: taskStatus === "Completed" ? new Date() : null,
  });

  res.status(201).json({
    success: true,
    task: { ...task.toObject(), totalSeconds: 0 },
  });
});

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = asyncHandler(async (req, res) => {
  const updates = updateTaskSchema.parse(req.body);
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  if (task.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Forbidden: you do not own this task");
  }

  if (updates.title !== undefined) task.title = updates.title;
  if (updates.description !== undefined) task.description = updates.description;
  if (updates.status !== undefined) {
    task.status = updates.status;
    task.completedAt = updates.status === "Completed" ? new Date() : null;

    if (updates.status === "Completed") {
      const runningLogs = await TimeLog.find({
        task: task._id,
        user: req.user._id,
        endTime: null,
      });

      const endTime = new Date();
      for (const log of runningLogs) {
        log.endTime = endTime;
        log.durationSeconds = Math.max(
          1,
          Math.floor((endTime.getTime() - log.startTime.getTime()) / 1000)
        );
        await log.save();
      }
    }
  }

  const updatedTask = await task.save();
  res.status(200).json({ success: true, task: updatedTask });
});

// @desc    Delete a task and its time logs
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  if (task.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Forbidden: you do not own this task");
  }

  await TimeLog.deleteMany({ task: task._id, user: req.user._id });
  await task.deleteOne();

  res.status(200).json({ success: true, message: "Task and associated time logs deleted" });
});