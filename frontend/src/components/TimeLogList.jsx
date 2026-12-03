import { useState } from "react";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { formatDuration } from "../utils/formatTime";

const toLocalInputValue = (isoString) => {
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const formatDateTime = (isoString) =>
  new Date(isoString).toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold">
          Time Logs {totalLogs > 0 ? `(${logs.length} of ${totalLogs})` : ""}
        </h2>
      </div>

      {editError && (
        <div className="mb-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {editError}
        </div>
      )}

      {logs.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          No time sessions recorded yet. Click Start on any task!
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800">
                <th className="pb-2 font-medium">Task</th>
                <th className="pb-2 font-medium">Started</th>
                <th className="pb-2 font-medium">Ended</th>
                <th className="pb-2 text-right font-medium">Duration</th>
                <th className="pb-2 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {logs.map((log) => {
                const isEditing = editingId === log._id;
                return (
                  <tr key={log._id}>
                    <td className="py-2.5 font-medium">
                      {log.task?.title || "Deleted Task"}
                    </td>
                    <td className="py-2.5 text-xs text-slate-500">
                      {isEditing ? (
                        <input
                          type="datetime-local"
                          step="1"
                          value={editStart}
                          onChange={(e) => setEditStart(e.target.value)}
                          className="rounded-md border border-slate-300 bg-transparent px-2 py-1 text-xs text-slate-800 dark:border-slate-700 dark:text-slate-200"
                        />
                      ) : (
                        formatDateTime(log.startTime)
                      )}
                    </td>
                    <td className="py-2.5 text-xs text-slate-500">
                      {isEditing ? (
                        <input
                          type="datetime-local"
                          step="1"
                          value={editEnd}
                          onChange={(e) => setEditEnd(e.target.value)}
                          className="rounded-md border border-slate-300 bg-transparent px-2 py-1 text-xs text-slate-800 dark:border-slate-700 dark:text-slate-200"
                        />
                      ) : log.endTime ? (
                        formatDateTime(log.endTime)
                      ) : (
                        "Running..."
                      )}
                    </td>
                    <td className="py-2.5 text-right font-mono text-xs font-semibold">
                      {log.endTime ? formatDuration(log.durationSeconds) : "Active"}
                    </td>
                    <td className="py-2.5 text-right">
                      {log.endTime && (
                        <div className="inline-flex items-center gap-1">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleSave(log._id)}
                                disabled={saving}
                                title="Save changes"
                                className="rounded-md p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={cancelEditing}
                                disabled={saving}
                                title="Cancel"
                                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              {onUpdateLog && (
                                <button
                                  onClick={() => startEditing(log)}
                                  title="Edit time log"
                                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              )}
                              {onDeleteLog && (
                                <button
                                  onClick={() => onDeleteLog(log._id)}
                                  title="Delete time log"
                                  className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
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
      )}

      {hasMore && onLoadMore && (
        <div className="mt-4 flex justify-center">
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {loadingMore ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
