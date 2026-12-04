import { useEffect, useState } from "react";
import {
  Check,
  MoreVertical,
  Pencil,
  Play,
  Sparkles,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { formatDuration } from "../utils/formatTime";

const statusStyles = {
  Pending: "bg-accent-amber/15 text-accent-amber",
  "In Progress": "bg-accent-violet/15 text-accent-violet",
  Completed: "bg-accent-mint/15 text-accent-mint",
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description || "");

  useEffect(() => {
    if (!activeLog) {
      setElapsed(0);
      return;
    }

    const updateElapsed = () => {
      const diff = Math.floor(
        (Date.now() - new Date(activeLog.startTime).getTime()) / 1000
      );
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
      className={`rounded-cockpit-lg border p-4 transition-colors duration-cockpit ${
        activeLog
          ? "border-accent-mint/50 bg-accent-mint/5"
          : "border-cockpit-border bg-cockpit-surface hover:border-cockpit-muted/40"
      }`}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 space-y-1">
          {isEditing ? (
            <div className="space-y-2">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                aria-label="Edit task title"
                className="w-full rounded-cockpit border border-cockpit-border bg-cockpit-raised px-3 py-2 text-sm font-medium text-cockpit-text focus:border-accent-violet focus:outline-none"
              />
              <textarea
                rows={2}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                aria-label="Edit task description"
                className="w-full rounded-cockpit border border-cockpit-border bg-cockpit-raised px-3 py-2 text-xs text-cockpit-text focus:border-accent-violet focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-cockpit bg-accent-violet px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-violet-hover"
                >
                  <Check className="h-3.5 w-3.5" /> Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-cockpit border border-cockpit-border bg-cockpit-raised px-3 py-1.5 text-xs font-medium text-cockpit-text"
                >
                  <X className="h-3.5 w-3.5" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    statusStyles[task.status]
                  }`}
                >
                  {task.status}
                </span>
                {task.aiEnhanced && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-accent-violet/15 px-2 py-0.5 text-[11px] font-medium text-accent-violet">
                    <Sparkles className="h-3 w-3" /> AI
                  </span>
                )}
                <h3 className="min-w-0 max-w-full text-sm font-semibold text-cockpit-text [overflow-wrap:anywhere]">
                  {task.title}
                </h3>
              </div>
              {task.description && (
                <p className="break-words text-xs leading-relaxed text-cockpit-muted">
                  {task.description}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
          <div className="rounded-cockpit border border-cockpit-border bg-cockpit-raised px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums">
            {activeLog ? (
              <span className="text-accent-mint">{formatDuration(elapsed)}</span>
            ) : (
              <span className="text-cockpit-text">
                {formatDuration(totalDisplayed)}
              </span>
            )}
          </div>

          {activeLog ? (
            <button
              type="button"
              onClick={() => onStopTimer(activeLog._id)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-cockpit bg-accent-danger px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity duration-cockpit hover:opacity-90 sm:min-h-[36px]"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartTimer(task._id)}
              disabled={
                task.status === "Completed" || hasActiveTimer || isStarting
              }
              title={
                hasActiveTimer
                  ? "Stop the running timer before starting another"
                  : "Start timer"
              }
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-cockpit bg-accent-violet px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-cockpit hover:bg-accent-violet-hover disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[36px]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isStarting ? "Starting..." : "Start"}
            </button>
          )}

          <select
            value={task.status}
            onChange={(e) => onUpdateTask(task._id, { status: e.target.value })}
            aria-label={`Change status for ${task.title}`}
            className="min-h-[44px] rounded-cockpit border border-cockpit-border bg-cockpit-raised px-2.5 py-1.5 text-xs font-medium text-cockpit-text focus:border-accent-violet focus:outline-none sm:min-h-[36px]"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Actions menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={`More actions for ${task.title}`}
              aria-expanded={menuOpen}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-cockpit border border-cockpit-border bg-cockpit-raised text-cockpit-muted transition-colors duration-cockpit hover:text-cockpit-text sm:min-h-[36px] sm:min-w-[36px]"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div
                onMouseLeave={() => setMenuOpen(false)}
                className="absolute right-0 z-20 mt-1 w-36 rounded-cockpit border border-cockpit-border bg-cockpit-surface p-1 shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsEditing(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-cockpit-text hover:bg-cockpit-raised"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit task
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeleteTask(task._id);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-accent-danger hover:bg-accent-danger/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete task
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {activeLog && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-accent-mint/20 pt-2 text-xs text-cockpit-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-accent-mint">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent-mint" />
            Session active
          </span>
          <span className="font-mono tabular-nums">
            Total incl. current: {formatDuration(totalDisplayed)}
          </span>
        </div>
      )}
    </div>
  );
}
