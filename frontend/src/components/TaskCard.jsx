import { useEffect, useState } from "react";
import { Play, Square, Pencil, Trash2, Check, X, Sparkles } from "lucide-react";
import { formatDuration } from "../utils/formatTime";

const statusStyles = {
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  "In Progress": "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300",
  Completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
};

export default function TaskCard({
  task,
  activeLog,
  hasActiveTimer = false,
  isStarting = false,
  onStartTimer,
  onStopTimer,
  onUpdateTask,
  onDeleteTask,
}) {
  const [elapsed, setElapsed] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description || "");

  useEffect(() => {
    if (!activeLog) {
      setElapsed(0);
      return;
    }

    const updateElapsed = () => {
      const diff = Math.floor((Date.now() - new Date(activeLog.startTime).getTime()) / 1000);
      setElapsed(Math.max(0, diff));
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);
    return () => clearInterval(interval);
  }, [activeLog]);

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) return;
    await onUpdateTask(task._id, {
      title: editTitle.trim(),
      description: editDesc.trim(),
    });
    setIsEditing(false);
  };

  const totalDisplayed = (task.totalSeconds || 0) + elapsed;

  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm transition-all hover:shadow-md ${
        activeLog
          ? "border-indigo-400 bg-indigo-50/30 ring-2 ring-indigo-500/20 dark:border-indigo-500/70 dark:bg-indigo-950/20"
          : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
      }`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1 space-y-1.5">
          {isEditing ? (
            <div className="space-y-2">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-1.5 text-sm font-medium dark:border-slate-700"
              />
              <textarea
                rows={2}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-1.5 text-xs dark:border-slate-700"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveEdit}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
                >
                  <Check className="h-3.5 w-3.5" /> Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1 text-xs dark:border-slate-700"
                >
                  <X className="h-3.5 w-3.5" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="min-w-0 max-w-full font-semibold text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                  {task.title}
                </h3>
                {task.aiEnhanced && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                    <Sparkles className="h-3 w-3" /> AI
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    statusStyles[task.status]
                  }`}
                >
                  {task.status}
                </span>
              </div>
              {task.description && (
                <p className="break-words text-sm text-slate-600 dark:text-slate-400">
                  {task.description}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
          <div className="rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-sm font-semibold tabular-nums dark:bg-slate-800">
            {activeLog ? (
              <span className="text-indigo-600 dark:text-indigo-400">
                {formatDuration(elapsed)}
              </span>
            ) : (
              <span>{formatDuration(totalDisplayed)}</span>
            )}
          </div>

          {activeLog ? (
            <button
              onClick={() => onStopTimer(activeLog._id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
          ) : (
            <button
              onClick={() => onStartTimer(task._id)}
              disabled={task.status === "Completed" || hasActiveTimer || isStarting}
              title={
                hasActiveTimer
                  ? "Stop the running timer before starting another"
                  : "Start timer"
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isStarting ? "Starting..." : "Start"}
            </button>
          )}

          <select
            value={task.status}
            onChange={(e) => onUpdateTask(task._id, { status: e.target.value })}
            aria-label="Task status"
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <button
            onClick={() => setIsEditing(true)}
            title="Edit task"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            onClick={() => onDeleteTask(task._id)}
            title="Delete task"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {activeLog && (
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-600" />
            Session active
          </span>
          <span>Total incl. current: {formatDuration(totalDisplayed)}</span>
        </div>
      )}
    </div>
  );
}
