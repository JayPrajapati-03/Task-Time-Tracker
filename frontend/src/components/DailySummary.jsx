import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Flame, ListTodo } from "lucide-react";
import { formatDuration } from "../utils/formatTime";

export default function DailySummary({ summary, activeLogs = [] }) {
  const [now, setNow] = useState(() => Date.now());
  const [fetchedAt, setFetchedAt] = useState(() => Date.now());
  const [activeListTab, setActiveListTab] = useState("completed");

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

  const inQueueCount =
    (summary.inProgressCount || 0) + (summary.pendingCount || 0);
  const completedCount = summary.completedTodayCount || 0;
  const totalGoalTasks = completedCount + inQueueCount;
  const goalPct =
    totalGoalTasks > 0 ? Math.round((completedCount / totalGoalTasks) * 100) : 0;

  // SVG progress ring (radius 22, circumference ~ 138.23)
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (goalPct / 100) * circumference;

  const metrics = [
    {
      label: "Tracked Today",
      value: formatDuration(summary.totalTrackedSecondsToday + liveExtraSeconds),
      icon: Clock,
      iconColor: "text-accent-mint",
      mono: true,
    },
    {
      label: "Worked On",
      value: summary.tasksWorkedOnToday.length,
      icon: Flame,
      iconColor: "text-accent-violet",
    },
    {
      label: "Completed",
      value: completedCount,
      icon: CheckCircle2,
      iconColor: "text-accent-mint",
    },
    {
      label: "In Queue",
      value: inQueueCount,
      icon: ListTodo,
      iconColor: "text-accent-violet",
    },
  ];

  const groups = [
    {
      id: "completed",
      label: "Completed",
      title: "Completed Today",
      items: summary.completedTodayTasks || [],
      empty: "No tasks completed today.",
      dot: "bg-accent-mint",
    },
    {
      id: "inprogress",
      label: "In Progress",
      title: "In Progress",
      items: summary.inProgressTasks || [],
      empty: "No tasks in progress.",
      dot: "bg-accent-violet",
    },
    {
      id: "pending",
      label: "Pending",
      title: "Pending",
      items: summary.pendingTasks || [],
      empty: "No pending tasks.",
      dot: "bg-accent-amber",
    },
  ];

  const selectedGroup =
    groups.find((g) => g.id === activeListTab) || groups[0];

  return (
    <aside className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-cockpit-muted">
          Today&apos;s Progress
        </h2>
      </div>

      {/* 2x2 Metric Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-3 shadow-[0_1px_2px_rgba(26,22,20,0.03)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-cockpit-muted">{m.label}</span>
                <Icon className={`h-3.5 w-3.5 shrink-0 ${m.iconColor}`} />
              </div>
              <p
                className={`mt-1.5 tabular-nums text-cockpit-text ${
                  m.mono
                    ? "font-mono text-base font-semibold"
                    : "font-serif text-2xl leading-none"
                }`}
              >
                {m.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Daily Goal Ring Card */}
      <div className="flex items-center justify-between gap-4 rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface px-4 py-3 shadow-[0_1px_2px_rgba(26,22,20,0.03)]">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-cockpit-muted">
            Daily Goal
          </span>
          <p className="mt-0.5 font-serif text-xl leading-tight text-cockpit-text">
            {completedCount} / {totalGoalTasks}{" "}
            <span className="font-sans text-xs font-normal text-cockpit-muted">
              tasks
            </span>
          </p>
          <p className="mt-0.5 text-xs font-medium text-accent-mint">
            {goalPct}% completed today
          </p>
        </div>

        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
          <svg className="h-12 w-12 -rotate-90" viewBox="0 0 56 56">
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="none"
              stroke="#EAE4DD"
              strokeWidth="5"
            />
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="none"
              stroke="#B8421B"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-300"
            />
          </svg>
          <span className="absolute font-mono text-[10px] font-semibold tabular-nums text-cockpit-text">
            {goalPct}%
          </span>
        </div>
      </div>

      {/* Today's Timeline */}
      {summary.tasksWorkedOnToday.length > 0 && (
        <div className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface px-4 py-3 shadow-[0_1px_2px_rgba(26,22,20,0.03)]">
          <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-cockpit-muted">
            Today&apos;s Timeline
          </h3>
          <div className="max-h-24 divide-y divide-cockpit-border overflow-y-auto">
            {summary.tasksWorkedOnToday.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 py-1.5 text-xs"
              >
                <span className="flex min-w-0 flex-1 items-center gap-2 font-medium text-cockpit-text">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      item.status === "Completed"
                        ? "bg-accent-mint"
                        : "bg-accent-violet"
                    }`}
                  />
                  <span className="truncate">{item.title}</span>
                </span>
                <span className="shrink-0 font-mono tabular-nums text-cockpit-muted">
                  {formatDuration(item.secondsToday)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabbed Status Lists (compact, zero vertical bloat) */}
      <div className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-3.5 shadow-[0_1px_2px_rgba(26,22,20,0.03)]">
        <div className="mb-2.5 flex flex-wrap gap-1 border-b border-cockpit-border pb-2">
          {groups.map((group) => {
            const active = selectedGroup.id === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => setActiveListTab(group.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-cockpit ${
                  active
                    ? "bg-accent-violet text-white"
                    : "text-cockpit-muted hover:bg-cockpit-raised hover:text-cockpit-text"
                }`}
              >
                {group.label} ({group.items.length})
              </button>
            );
          })}
        </div>

        {selectedGroup.items.length === 0 ? (
          <p className="text-xs text-cockpit-muted">{selectedGroup.empty}</p>
        ) : (
          <ul className="max-h-24 space-y-1.5 overflow-y-auto">
            {selectedGroup.items.map((task) => (
              <li key={task._id} className="flex items-center gap-2 text-xs">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${selectedGroup.dot}`}
                />
                <span className="truncate text-cockpit-text">{task.title}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
