import { useEffect, useState } from "react";
import { CheckCircle2, Clock, ListTodo, Flame } from "lucide-react";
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

  const cards = [
    {
      label: "Tracked Today",
      value: formatDuration(summary.totalTrackedSecondsToday + liveExtraSeconds),
      icon: Clock,
      color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 dark:text-indigo-400",
    },
    {
      label: "Worked On Today",
      value: summary.tasksWorkedOnToday.length,
      icon: Flame,
      color: "text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400",
    },
    {
      label: "Completed Today",
      value: summary.completedTodayCount,
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400",
    },
    {
      label: "In Progress / Pending",
      value: `${summary.inProgressCount} / ${summary.pendingCount}`,
      icon: ListTodo,
      color: "text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Daily Summary ({summary.date})</h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900/95"
            >
              <div className={`rounded-xl p-2.5 ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
                <p className="text-lg font-bold tracking-tight tabular-nums">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {summary.tasksWorkedOnToday.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Tasks Worked On Today
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {summary.tasksWorkedOnToday.map((item) => (
              <div key={item._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="min-w-0 flex-1 truncate font-medium">{item.title}</span>
                <span className="shrink-0 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {formatDuration(item.secondsToday)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          {
            title: "Completed Today",
            items: summary.completedTodayTasks || [],
            empty: "No tasks completed today.",
            dot: "bg-emerald-500",
          },
          {
            title: "In Progress",
            items: summary.inProgressTasks || [],
            empty: "No tasks in progress.",
            dot: "bg-blue-500",
          },
          {
            title: "Pending",
            items: summary.pendingTasks || [],
            empty: "No pending tasks.",
            dot: "bg-amber-500",
          },
        ].map((group) => (
          <div
            key={group.title}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              {group.title} ({group.items.length})
            </h3>
            {group.items.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500">{group.empty}</p>
            ) : (
              <ul className="space-y-1.5">
                {group.items.map((task) => (
                  <li key={task._id} className="flex items-center gap-2 text-sm">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${group.dot}`} />
                    <span className="truncate">{task.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
