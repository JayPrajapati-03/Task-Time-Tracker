import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Flame, ListTodo } from "lucide-react";
import { formatDuration } from "../utils/formatTime";

export default function DailySummary({ summary, activeLogs = [] }) {
  const [now, setNow] = useState(() => Date.now());
  const [fetchedAt, setFetchedAt] = useState(() => Date.now());

  useEffect(() => {
    const t = Date.now();
    setFetchedAt(t);
    setNow(t);
  }, [summary]);

  useEffect(() => {
    if (activeLogs.length === 0) return;
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [activeLogs.length]);

  if (!summary) return null;

  const liveExtraSeconds =
    activeLogs.length > 0
      ? Math.max(0, Math.floor((now - fetchedAt) / 1000)) * activeLogs.length
      : 0;

  const metrics = [
    {
      label: "Tracked Today",
      value: formatDuration(summary.totalTrackedSecondsToday + liveExtraSeconds),
      icon: Clock,
      accent: "text-accent-mint bg-accent-mint/15",
      mono: true,
    },
    {
      label: "Worked On",
      value: summary.tasksWorkedOnToday.length,
      icon: Flame,
      accent: "text-accent-amber bg-accent-amber/15",
    },
    {
      label: "Completed",
      value: summary.completedTodayCount,
      icon: CheckCircle2,
      accent: "text-accent-mint bg-accent-mint/15",
    },
    {
      label: "Active / Pending",
      value: `${summary.inProgressCount} / ${summary.pendingCount}`,
      icon: ListTodo,
      accent: "text-accent-violet bg-accent-violet/15",
    },
  ];

  const groups = [
    {
      title: "Completed Today",
      items: summary.completedTodayTasks || [],
      empty: "No tasks completed today.",
      dot: "bg-accent-mint",
    },
    {
      title: "In Progress",
      items: summary.inProgressTasks || [],
      empty: "No tasks in progress.",
      dot: "bg-accent-violet",
    },
    {
      title: "Pending",
      items: summary.pendingTasks || [],
      empty: "No pending tasks.",
      dot: "bg-accent-amber",
    },
  ];

  return (
    <aside className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-cockpit-muted">
          Today&apos;s Progress
        </h2>
        <span className="font-mono text-xs text-cockpit-muted">
          {summary.date}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-cockpit-muted">{m.label}</span>
                <span className={`rounded-md p-1.5 ${m.accent}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p
                className={`mt-2 text-lg font-bold tabular-nums text-cockpit-text ${
                  m.mono ? "font-mono" : ""
                }`}
              >
                {m.value}
              </p>
            </div>
          );
        })}
      </div>

      {summary.tasksWorkedOnToday.length > 0 && (
        <div className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-4">
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-cockpit-muted">
            Worked On Today
          </h3>
          <div className="divide-y divide-cockpit-border">
            {summary.tasksWorkedOnToday.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 py-2 text-xs"
              >
                <span className="min-w-0 flex-1 truncate font-medium text-cockpit-text">
                  {item.title}
                </span>
                <span className="shrink-0 font-mono tabular-nums text-cockpit-muted">
                  {formatDuration(item.secondsToday)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {groups.map((group) => (
          <div
            key={group.title}
            className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-3.5"
          >
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-cockpit-muted">
              {group.title} ({group.items.length})
            </h3>
            {group.items.length === 0 ? (
              <p className="text-xs text-cockpit-muted">{group.empty}</p>
            ) : (
              <ul className="space-y-1.5">
                {group.items.map((task) => (
                  <li key={task._id} className="flex items-center gap-2 text-xs">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${group.dot}`}
                    />
                    <span className="truncate text-cockpit-text">
                      {task.title}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
}
