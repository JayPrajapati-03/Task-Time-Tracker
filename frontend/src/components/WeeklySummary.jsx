import { useState } from "react";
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
  const [hoveredDate, setHoveredDate] = useState(null);

  if (!weekly || !weekly.days?.length) return null;

  const maxSeconds = Math.max(...weekly.days.map((d) => d.seconds), 60);
  const midSeconds = Math.round(maxSeconds / 2);

  return (
    <section className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-4 sm:p-5">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-accent-violet" />
          <h2 className="text-base font-bold text-cockpit-text">
            Last 7 Days
          </h2>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <div className="rounded-cockpit border border-cockpit-border bg-cockpit-raised px-3 py-1.5">
            <span className="text-cockpit-muted">Weekly Total: </span>
            <span className="font-mono font-semibold tabular-nums text-cockpit-text">
              {formatDuration(weekly.totalSeconds)}
            </span>
          </div>
          <div className="rounded-cockpit border border-cockpit-border bg-cockpit-raised px-3 py-1.5">
            <span className="text-cockpit-muted">Daily Avg: </span>
            <span className="font-mono font-semibold tabular-nums text-cockpit-text">
              {formatDuration(weekly.dailyAverageSeconds)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        {/* Y-Axis */}
        <div className="flex h-44 flex-col justify-between pb-6 text-right font-mono text-[10px] tabular-nums text-cockpit-muted">
          <span>{formatShortHours(maxSeconds)}</span>
          <span>{formatShortHours(midSeconds)}</span>
          <span>0m</span>
        </div>

        {/* Chart Area */}
        <div className="relative flex-1">
          {/* Gridlines */}
          <div className="pointer-events-none absolute inset-0 bottom-6 flex flex-col justify-between">
            <div className="border-t border-dashed border-cockpit-border" />
            <div className="border-t border-dashed border-cockpit-border" />
            <div className="border-t border-cockpit-border" />
          </div>

          <div className="relative grid h-44 grid-cols-7 items-end gap-1.5 sm:gap-3">
            {weekly.days.map((day, idx) => {
              const heightPct =
                day.seconds > 0
                  ? Math.round((day.seconds / maxSeconds) * 100)
                  : 0;
              const isToday = idx === weekly.days.length - 1;
              const isHovered = hoveredDate === day.date;

              return (
                <div
                  key={day.date}
                  onMouseEnter={() => setHoveredDate(day.date)}
                  onMouseLeave={() => setHoveredDate(null)}
                  className="relative flex h-full flex-col items-center justify-end gap-2"
                >
                  {/* Hover tooltip */}
                  {isHovered && (
                    <div className="pointer-events-none absolute -top-7 z-10 whitespace-nowrap rounded-md border border-cockpit-border bg-cockpit-surface px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-cockpit-text shadow-sm">
                      {formatDuration(day.seconds)}
                    </div>
                  )}

                  <div className="flex w-full flex-1 items-end justify-center pt-2">
                    <div
                      style={{ height: `${heightPct}%` }}
                      title={`${day.date}: ${formatDuration(day.seconds)}`}
                      className={`w-full max-w-[38px] rounded-t-md transition-all duration-cockpit ${
                        day.seconds === 0
                          ? "h-[2px] bg-cockpit-border"
                          : isToday
                            ? "min-h-[6px] bg-accent-violet"
                            : "min-h-[6px] bg-accent-violet/40 hover:bg-accent-violet/65"
                      }`}
                    />
                  </div>

                  <span
                    className={`text-[10px] font-medium sm:text-xs ${
                      isToday
                        ? "font-bold text-accent-violet"
                        : "text-cockpit-muted"
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
