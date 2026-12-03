import { Trash2 } from "lucide-react";
import { formatDuration } from "../utils/formatTime";

export default function TimeLogList({ logs, onDeleteLog }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-3 text-base font-bold">Recent Time Logs</h2>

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
              {logs.map((log) => (
                <tr key={log._id}>
                  <td className="py-2.5 font-medium">
                    {log.task?.title || "Deleted Task"}
                  </td>
                  <td className="py-2.5 text-xs text-slate-500">
                    {new Date(log.startTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="py-2.5 text-xs text-slate-500">
                    {log.endTime
                      ? new Date(log.endTime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Running..."}
                  </td>
                  <td className="py-2.5 text-right font-mono text-xs font-semibold">
                    {log.endTime ? formatDuration(log.durationSeconds) : "Active"}
                  </td>
                  <td className="py-2.5 text-right">
                    {log.endTime && onDeleteLog && (
                      <button
                        onClick={() => onDeleteLog(log._id)}
                        title="Delete time log"
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
