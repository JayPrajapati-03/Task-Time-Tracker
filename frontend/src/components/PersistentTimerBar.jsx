import { useEffect, useState } from "react";
import { AlertTriangle, Play, Square, Timer } from "lucide-react";
import { formatDuration } from "../utils/formatTime";

const TWO_HOURS_SECONDS = 2 * 60 * 60;

export default function PersistentTimerBar({
  activeLog,
  onStopTimer,
  onInviteFocus,
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!activeLog) {
      setElapsed(0);
      return;
    }

    const tick = () => {
      const diff = Math.floor(
        (Date.now() - new Date(activeLog.startTime).getTime()) / 1000
      );
      setElapsed(Math.max(0, diff));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeLog]);

  if (!activeLog) {
    return (
      <div className="flex flex-col gap-3 rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-cockpit bg-cockpit-raised text-cockpit-muted">
            <Timer className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-cockpit-text">
              Ready to focus
            </p>
            <p className="text-xs text-cockpit-muted">
              Start a timer on any task to track your current session.
            </p>
          </div>
        </div>
        {onInviteFocus && (
          <button
            type="button"
            onClick={onInviteFocus}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-cockpit border border-cockpit-border bg-cockpit-raised px-3.5 py-2 text-xs font-semibold text-cockpit-text transition-colors duration-cockpit hover:border-accent-violet/50 hover:text-accent-violet sm:min-h-[36px]"
          >
            <Play className="h-3.5 w-3.5" />
            Pick a task
          </button>
        )}
      </div>
    );
  }

  const isOverTwoHours = elapsed >= TWO_HOURS_SECONDS;

  return (
    <div
      className={`flex flex-col gap-3 rounded-cockpit-lg border px-4 py-3 transition-colors duration-cockpit sm:flex-row sm:items-center sm:justify-between ${
        isOverTwoHours
          ? "border-accent-amber/50 bg-accent-amber/10"
          : "border-accent-mint/40 bg-cockpit-surface"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
            isOverTwoHours
              ? "animate-pulse bg-accent-amber"
              : "animate-pulse bg-accent-mint"
          }`}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-cockpit-muted">
              Running
            </span>
            {isOverTwoHours && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-amber/20 px-2 py-0.5 text-[11px] font-semibold text-accent-amber">
                <AlertTriangle className="h-3 w-3" />
                Over 2 hours
              </span>
            )}
          </div>
          <p className="truncate text-sm font-semibold text-cockpit-text">
            {activeLog.task?.title || "Active task"}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <span className="font-mono text-xl font-semibold tabular-nums tracking-tight text-accent-mint sm:text-2xl">
          {formatDuration(elapsed)}
        </span>
        <button
          type="button"
          onClick={() => onStopTimer(activeLog._id)}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-cockpit bg-accent-danger px-4 py-2 text-xs font-semibold text-white transition-opacity duration-cockpit hover:opacity-90 sm:min-h-[38px]"
        >
          <Square className="h-3.5 w-3.5 fill-current" />
          Stop
        </button>
      </div>
    </div>
  );
}
