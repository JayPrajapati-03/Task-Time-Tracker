import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  MoreVertical,
  Pencil,
  Play,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { formatDuration } from "../utils/formatTime";

const STATUS_OPTIONS = [
  {
    value: "Pending",
    badge: "border-[#EAD9CE] bg-[#FDF7F3] text-[#B8421B]",
    dot: "bg-[#B8421B]",
  },
  {
    value: "In Progress",
    badge: "border-[#D8DDF5] bg-[#F4F6FD] text-[#3B5BDB]",
    dot: "bg-[#3B5BDB]",
  },
  {
    value: "Completed",
    badge: "border-[#CBEBD9] bg-[#F2FBF6] text-[#0E9F6E]",
    dot: "bg-[#0E9F6E]",
  },
];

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
  const [statusOpen, setStatusOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description || "");
  const statusRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (statusRef.current && !statusRef.current.contains(e.target)) {
        setStatusOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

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
      className={`rounded-cockpit-lg border p-4 shadow-[0_1px_2px_rgba(26,22,20,0.03)] transition-colors duration-cockpit ${
        activeLog
          ? "border-accent-mint/60 bg-accent-mint/5"
          : "border-cockpit-border bg-cockpit-surface hover:border-[#D5CEC4]"
      }`}
    >
      {isEditing ? (
        <div className="space-y-2.5">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            aria-label="Edit task title"
            className="w-full rounded-cockpit border border-cockpit-border bg-cockpit-bg px-3 py-2 text-sm font-medium text-cockpit-text focus:border-accent-violet focus:outline-none"
          />
          <textarea
            rows={2}
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
            aria-label="Edit task description"
            className="w-full rounded-cockpit border border-cockpit-border bg-cockpit-bg px-3 py-2 text-xs text-cockpit-text focus:border-accent-violet focus:outline-none"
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
        <div className="space-y-3">
          {/* Top row: AI badge + Title | Status select + Actions menu */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {task.aiEnhanced && (
                <span className="shrink-0 rounded bg-[#F5EFE6] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#9A6B2F]">
                  AI
                </span>
              )}
              <h3 className="min-w-0 max-w-full text-sm font-semibold text-cockpit-text [overflow-wrap:anywhere]">
                {task.title}
              </h3>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {/* Custom Status Dropdown */}
              <div ref={statusRef} className="relative">
                {(() => {
                  const currentStatus =
                    STATUS_OPTIONS.find((s) => s.value === task.status) ||
                    STATUS_OPTIONS[0];
                  return (
                    <button
                      type="button"
                      onClick={() => setStatusOpen((o) => !o)}
                      aria-label={`Change status for ${task.title}`}
                      aria-expanded={statusOpen}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-opacity duration-cockpit hover:opacity-90 ${currentStatus.badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${currentStatus.dot}`}
                      />
                      <span>{task.status}</span>
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                    </button>
                  );
                })()}

                {statusOpen && (
                  <div className="absolute right-0 z-30 mt-1.5 w-40 rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-1 shadow-lg">
                    {STATUS_OPTIONS.map((opt) => {
                      const selected = opt.value === task.status;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setStatusOpen(false);
                            if (!selected) {
                              onUpdateTask(task._id, { status: opt.value });
                            }
                          }}
                          className={`flex w-full items-center justify-between rounded-cockpit px-2.5 py-2 text-xs font-medium transition-colors duration-cockpit ${
                            selected
                              ? "bg-cockpit-raised text-cockpit-text"
                              : "text-cockpit-muted hover:bg-cockpit-raised/70 hover:text-cockpit-text"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${opt.dot}`}
                            />
                            {opt.value}
                          </span>
                          {selected && (
                            <Check className="h-3.5 w-3.5 text-accent-violet" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label={`More actions for ${task.title}`}
                  aria-expanded={menuOpen}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-cockpit border border-cockpit-border bg-cockpit-surface text-cockpit-muted transition-colors duration-cockpit hover:bg-cockpit-raised hover:text-cockpit-text"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 z-30 mt-1.5 w-36 rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-1 shadow-lg">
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

          {/* Description */}
          {task.description && (
            <p className="break-words text-xs leading-relaxed text-cockpit-muted">
              {task.description}
            </p>
          )}

          {/* Bottom row: Timer value | Start / Stop button */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums">
              <Clock
                className={`h-3.5 w-3.5 ${
                  activeLog ? "text-accent-mint" : "text-cockpit-muted"
                }`}
              />
              <span
                className={
                  activeLog ? "text-accent-mint" : "text-cockpit-text"
                }
              >
                {activeLog
                  ? formatDuration(elapsed)
                  : formatDuration(totalDisplayed)}
              </span>
              {activeLog && (
                <span className="ml-1 text-[11px] font-sans font-medium text-accent-mint">
                  &bull; Running
                </span>
              )}
            </div>

            {activeLog ? (
              <button
                type="button"
                onClick={() => onStopTimer(activeLog._id)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-cockpit bg-accent-danger px-4 py-1.5 text-xs font-semibold text-white transition-opacity duration-cockpit hover:opacity-90 sm:min-h-[34px]"
              >
                <Square className="h-3 w-3 fill-current" />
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
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-cockpit bg-accent-violet px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-cockpit hover:bg-accent-violet-hover disabled:cursor-not-allowed disabled:bg-cockpit-raised disabled:text-cockpit-muted sm:min-h-[34px]"
              >
                <Play className="h-3 w-3 fill-current" />
                {isStarting ? "Starting..." : "Start"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
