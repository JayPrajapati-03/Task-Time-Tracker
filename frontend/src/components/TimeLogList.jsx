import { useMemo, useState } from "react";
import { Check, History, Pencil, Trash2, X } from "lucide-react";
import { formatDuration } from "../utils/formatTime";
import EmptyState from "./ui/EmptyState";

const toLocalInputValue = (isoString) => {
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const formatDateTime = (isoString) =>
  new Date(isoString).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const getDateGroupKey = (isoString) => {
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const formatDateGroupLabel = (isoString) =>
  new Date(isoString).toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function TimeLogList({
  logs,
  totalLogs = 0,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  onUpdateLog,
  onDeleteLog,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);

  const groupedLogs = useMemo(() => {
    const map = new Map();
    for (const log of logs) {
      const key = getDateGroupKey(log.startTime);
      if (!map.has(key)) {
        map.set(key, {
          key,
          label: formatDateGroupLabel(log.startTime),
          totalSeconds: 0,
          items: [],
        });
      }
      const group = map.get(key);
      group.items.push(log);
      if (log.endTime) {
        group.totalSeconds += log.durationSeconds || 0;
      }
    }
    return Array.from(map.values());
  }, [logs]);

  const startEditing = (log) => {
    setEditingId(log._id);
    setEditStart(toLocalInputValue(log.startTime));
    setEditEnd(toLocalInputValue(log.endTime));
    setEditError("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditStart("");
    setEditEnd("");
    setEditError("");
  };

  const handleSave = async (logId) => {
    if (!onUpdateLog) return;
    if (!editStart || !editEnd) {
      setEditError("Both start and end times are required.");
      return;
    }
    const startDate = new Date(editStart);
    const endDate = new Date(editEnd);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      setEditError("Please enter valid start and end dates.");
      return;
    }

    setEditError("");
    setSaving(true);
    try {
      const ok = await onUpdateLog(logId, {
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      });
      if (ok) cancelEditing();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-cockpit-muted">
          Time Logs {totalLogs > 0 ? `(${logs.length} of ${totalLogs})` : ""}
        </h2>
      </div>

      {editError && (
        <div
          role="alert"
          className="rounded-cockpit border border-accent-danger/40 bg-accent-danger/10 p-3 text-xs font-medium text-accent-danger"
        >
          {editError}
        </div>
      )}

      {logs.length === 0 ? (
        <EmptyState
          icon={History}
          title="No time sessions yet"
          description="Start a timer on any task to record your first focus session."
        />
      ) : (
        <div className="space-y-4">
          {groupedLogs.map((group) => (
            <section
              key={group.key}
              className="overflow-hidden rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface"
            >
              <div className="flex items-center justify-between border-b border-cockpit-border bg-cockpit-raised px-4 py-2.5">
                <h3 className="text-xs font-semibold text-cockpit-text">
                  {group.label}
                </h3>
                <span className="font-mono text-xs font-semibold tabular-nums text-cockpit-muted">
                  Daily total: {formatDuration(group.totalSeconds)}
                </span>
              </div>

              {/* Mobile stacked cards (< 768px) */}
              <div className="divide-y divide-cockpit-border md:hidden">
                {group.items.map((log) => {
                  const isEditing = editingId === log._id;
                  return (
                    <div key={log._id} className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 break-words text-sm font-semibold text-cockpit-text">
                          {log.task?.title || "Deleted Task"}
                        </p>
                        <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-cockpit-text">
                          {log.endTime
                            ? formatDuration(log.durationSeconds)
                            : "Active"}
                        </span>
                      </div>

                      {isEditing ? (
                        <div className="mt-3 space-y-2.5">
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-cockpit-muted">
                              Started
                            </label>
                            <input
                              type="datetime-local"
                              step="1"
                              value={editStart}
                              onChange={(e) => setEditStart(e.target.value)}
                              className="min-h-[44px] w-full min-w-0 rounded-cockpit border border-cockpit-border bg-cockpit-raised px-2.5 py-1.5 text-xs text-cockpit-text focus:border-accent-violet focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-cockpit-muted">
                              Ended
                            </label>
                            <input
                              type="datetime-local"
                              step="1"
                              value={editEnd}
                              onChange={(e) => setEditEnd(e.target.value)}
                              className="min-h-[44px] w-full min-w-0 rounded-cockpit border border-cockpit-border bg-cockpit-raised px-2.5 py-1.5 text-xs text-cockpit-text focus:border-accent-violet focus:outline-none"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2 space-y-1 text-xs text-cockpit-muted">
                          <p>Start: {formatDateTime(log.startTime)}</p>
                          <p>
                            End:{" "}
                            {log.endTime
                              ? formatDateTime(log.endTime)
                              : "Running..."}
                          </p>
                        </div>
                      )}

                      {log.endTime && (
                        <div className="mt-3 flex justify-end gap-2 border-t border-cockpit-border pt-2.5">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSave(log._id)}
                                disabled={saving}
                                className="inline-flex min-h-[44px] items-center gap-1 rounded-cockpit bg-accent-violet px-3.5 py-1.5 text-xs font-semibold text-white"
                              >
                                <Check className="h-3.5 w-3.5" /> Save
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditing}
                                disabled={saving}
                                className="inline-flex min-h-[44px] items-center gap-1 rounded-cockpit border border-cockpit-border bg-cockpit-raised px-3.5 py-1.5 text-xs font-medium text-cockpit-text"
                              >
                                <X className="h-3.5 w-3.5" /> Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              {onUpdateLog && (
                                <button
                                  type="button"
                                  onClick={() => startEditing(log)}
                                  className="inline-flex min-h-[44px] items-center gap-1 rounded-cockpit px-3 py-1.5 text-xs font-medium text-cockpit-muted hover:bg-cockpit-raised hover:text-cockpit-text"
                                >
                                  <Pencil className="h-3.5 w-3.5" /> Edit
                                </button>
                              )}
                              {onDeleteLog && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteLog(log._id)}
                                  className="inline-flex min-h-[44px] items-center gap-1 rounded-cockpit px-3 py-1.5 text-xs font-medium text-cockpit-muted hover:bg-accent-danger/10 hover:text-accent-danger"
                                >
                                  <Trash2 className="h-3.5 w-3.5" /> Delete
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Tablet & Desktop table (>= 768px) */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-cockpit-border text-xs text-cockpit-muted">
                      <th className="px-4 py-2.5 font-medium">Task</th>
                      <th className="px-4 py-2.5 font-medium">Started</th>
                      <th className="px-4 py-2.5 font-medium">Ended</th>
                      <th className="px-4 py-2.5 text-right font-medium">
                        Duration
                      </th>
                      <th className="px-4 py-2.5 text-right font-medium">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cockpit-border">
                    {group.items.map((log) => {
                      const isEditing = editingId === log._id;
                      return (
                        <tr
                          key={log._id}
                          className="transition-colors duration-cockpit hover:bg-cockpit-raised/50"
                        >
                          <td className="max-w-[260px] break-words px-4 py-3 font-medium text-cockpit-text">
                            {log.task?.title || "Deleted Task"}
                          </td>
                          <td className="px-4 py-3 text-xs text-cockpit-muted">
                            {isEditing ? (
                              <input
                                type="datetime-local"
                                step="1"
                                value={editStart}
                                onChange={(e) => setEditStart(e.target.value)}
                                className="rounded-cockpit border border-cockpit-border bg-cockpit-raised px-2 py-1 text-xs text-cockpit-text focus:border-accent-violet focus:outline-none"
                              />
                            ) : (
                              formatDateTime(log.startTime)
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-cockpit-muted">
                            {isEditing ? (
                              <input
                                type="datetime-local"
                                step="1"
                                value={editEnd}
                                onChange={(e) => setEditEnd(e.target.value)}
                                className="rounded-cockpit border border-cockpit-border bg-cockpit-raised px-2 py-1 text-xs text-cockpit-text focus:border-accent-violet focus:outline-none"
                              />
                            ) : log.endTime ? (
                              formatDateTime(log.endTime)
                            ) : (
                              <span className="font-medium text-accent-mint">
                                Running...
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-cockpit-text">
                            {log.endTime
                              ? formatDuration(log.durationSeconds)
                              : "Active"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {log.endTime && (
                              <div className="inline-flex items-center gap-1">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleSave(log._id)}
                                      disabled={saving}
                                      aria-label="Save time log changes"
                                      className="rounded-md p-1.5 text-accent-mint hover:bg-accent-mint/10"
                                    >
                                      <Check className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={cancelEditing}
                                      disabled={saving}
                                      aria-label="Cancel editing"
                                      className="rounded-md p-1.5 text-cockpit-muted hover:bg-cockpit-raised"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    {onUpdateLog && (
                                      <button
                                        type="button"
                                        onClick={() => startEditing(log)}
                                        aria-label="Edit time log"
                                        className="rounded-md p-1.5 text-cockpit-muted hover:bg-cockpit-raised hover:text-cockpit-text"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    {onDeleteLog && (
                                      <button
                                        type="button"
                                        onClick={() => onDeleteLog(log._id)}
                                        aria-label="Delete time log"
                                        className="rounded-md p-1.5 text-cockpit-muted hover:bg-accent-danger/10 hover:text-accent-danger"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}

      {hasMore && onLoadMore && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="min-h-[44px] rounded-cockpit border border-cockpit-border bg-cockpit-surface px-5 py-2 text-xs font-semibold text-cockpit-text transition-colors duration-cockpit hover:bg-cockpit-raised disabled:opacity-50 sm:min-h-[38px]"
          >
            {loadingMore ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
