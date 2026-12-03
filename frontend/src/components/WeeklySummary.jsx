import { BarChart3 } from "lucide-react";
import { formatDuration } from "../utils/formatTime";

const formatShortHours = (seconds) => {
  if (!seconds) return "0m";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h${mins > 0 ? ` ${mins}m` : ""}`;
  if (mins > 0) return `${mins}m`;
  return `${seconds}s`;
};

export default function WeeklySummary({ weekly }) {
  if (!weekly || !weekly.days?.length) return null;

  const maxSeconds = Math.max(...weekly.days.map((d) => d.seconds), 1);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold">Last 7 Days</h2>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Weekly Total: </span>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {formatDuration(weekly.totalSeconds)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Daily Avg: </span>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {formatDuration(weekly.dailyAverageSeconds)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid h-40 grid-cols-7 items-end gap-1.5 pt-4 sm:gap-3">
        {weekly.days.map((day, idx) => {
          const heightPct = day.seconds > 0 ? Math.round((day.seconds / maxSeconds) * 100) : 0;
          const isToday = idx === weekly.days.length - 1;

          return (
            <div
              key={day.date}
              title={`${day.date}: ${formatDuration(day.seconds)}`}
              className="flex h-full flex-col items-center justify-end gap-1.5"
            >
              <span className="text-[10px] font-medium tabular-nums text-slate-500 dark:text-slate-400 sm:text-xs">
                {formatShortHours(day.seconds)}
              </span>

              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full max-w-[36px] rounded-t-md transition-all ${
                    day.seconds === 0
                      ? "h-[2px] bg-slate-200 dark:bg-slate-800"
                      : isToday
                        ? "min-h-[6px] bg-indigo-600 dark:bg-indigo-500"
                        : "min-h-[6px] bg-indigo-300 dark:bg-indigo-800"
                  }`}
                />
              </div>

              <span
                className={`text-[10px] font-medium sm:text-xs ${
                  isToday
                    ? "font-bold text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
