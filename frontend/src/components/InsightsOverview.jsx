import { CheckCircle2, Clock } from "lucide-react";
import { formatDuration } from "../utils/formatTime";

export default function InsightsOverview({ tasks = [] }) {
  const totalTasks = tasks.length;
  const completedCount = tasks.filter((t) => t.status === "Completed").length;
  const inProgressCount = tasks.filter((t) => t.status === "In Progress").length;
  const pendingCount = tasks.filter((t) => t.status === "Pending").length;

  const topTasks = [...tasks]
    .filter((t) => (t.totalSeconds || 0) > 0)
    .sort((a, b) => (b.totalSeconds || 0) - (a.totalSeconds || 0))
    .slice(0, 5);

  const maxTaskSeconds = topTasks[0]?.totalSeconds || 1;

  const pct = (count) =>
    totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Top Tracked Tasks */}
      <section className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-4 shadow-[0_1px_2px_rgba(26,22,20,0.03)] sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4 text-accent-violet" />
          <h3 className="text-sm font-bold text-cockpit-text">
            Top Tracked Tasks
          </h3>
        </div>

        {topTasks.length === 0 ? (
          <p className="text-xs text-cockpit-muted">
            No tracked time on tasks yet. Start a timer to see your top tasks.
          </p>
        ) : (
          <div className="space-y-3">
            {topTasks.map((task) => {
              const barPct = Math.max(
                4,
                Math.round(((task.totalSeconds || 0) / maxTaskSeconds) * 100)
              );
              return (
                <div key={task._id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 flex-1 truncate font-medium text-cockpit-text">
                      {task.title}
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-cockpit-muted">
                      {formatDuration(task.totalSeconds || 0)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-cockpit-raised">
                    <div
                      style={{ width: `${barPct}%` }}
                      className="h-full rounded-full bg-accent-violet transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Task Status Breakdown */}
      <section className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-4 shadow-[0_1px_2px_rgba(26,22,20,0.03)] sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-accent-mint" />
            <h3 className="text-sm font-bold text-cockpit-text">
              Task Status Breakdown
            </h3>
          </div>
          <span className="text-xs text-cockpit-muted">
            {totalTasks} {totalTasks === 1 ? "task" : "tasks"} total
          </span>
        </div>

        {totalTasks === 0 ? (
          <p className="text-xs text-cockpit-muted">
            Create tasks to see your completion breakdown.
          </p>
        ) : (
          <div className="space-y-4">
            {/* Segmented progress bar */}
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-cockpit-raised">
              {completedCount > 0 && (
                <div
                  style={{ width: `${pct(completedCount)}%` }}
                  className="bg-accent-mint"
                  title={`Completed: ${completedCount}`}
                />
              )}
              {inProgressCount > 0 && (
                <div
                  style={{ width: `${pct(inProgressCount)}%` }}
                  className="bg-[#3B5BDB]"
                  title={`In Progress: ${inProgressCount}`}
                />
              )}
              {pendingCount > 0 && (
                <div
                  style={{ width: `${pct(pendingCount)}%` }}
                  className="bg-accent-violet"
                  title={`Pending: ${pendingCount}`}
                />
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-cockpit border border-cockpit-border bg-cockpit-bg p-2.5">
                <span className="flex items-center gap-1.5 text-cockpit-muted">
                  <span className="h-2 w-2 rounded-full bg-accent-mint" />
                  Completed
                </span>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-cockpit-text">
                  {completedCount} ({pct(completedCount)}%)
                </p>
              </div>
              <div className="rounded-cockpit border border-cockpit-border bg-cockpit-bg p-2.5">
                <span className="flex items-center gap-1.5 text-cockpit-muted">
                  <span className="h-2 w-2 rounded-full bg-[#3B5BDB]" />
                  In Progress
                </span>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-cockpit-text">
                  {inProgressCount} ({pct(inProgressCount)}%)
                </p>
              </div>
              <div className="rounded-cockpit border border-cockpit-border bg-cockpit-bg p-2.5">
                <span className="flex items-center gap-1.5 text-cockpit-muted">
                  <span className="h-2 w-2 rounded-full bg-accent-violet" />
                  Pending
                </span>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-cockpit-text">
                  {pendingCount} ({pct(pendingCount)}%)
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
