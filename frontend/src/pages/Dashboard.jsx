import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import TaskForm from "../components/TaskForm";
import TaskCard from "../components/TaskCard";
import DailySummary from "../components/DailySummary";
import WeeklySummary from "../components/WeeklySummary";
import TimeLogList from "../components/TimeLogList";

const STATUS_TABS = ["All", "Pending", "In Progress", "Completed"];
const LOGS_PAGE_SIZE = 20;

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [logsPage, setLogsPage] = useState(1);
  const [hasMoreLogs, setHasMoreLogs] = useState(false);
  const [totalLogs, setTotalLogs] = useState(0);
  const [loadingMoreLogs, setLoadingMoreLogs] = useState(false);
  const logsPageRef = useRef(1);
  const [activeLogs, setActiveLogs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [weeklySummary, setWeeklySummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [startingTaskId, setStartingTaskId] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const tzOffsetMinutes = new Date().getTimezoneOffset();
      const pagesToFetch = logsPageRef.current;
      const logRequests = Array.from({ length: pagesToFetch }, (_, idx) =>
        api.get(`/timelogs?page=${idx + 1}&limit=${LOGS_PAGE_SIZE}`)
      );

      const [tasksRes, activeRes, summaryRes, weeklyRes, ...logPages] = await Promise.all([
        api.get("/tasks"),
        api.get("/timelogs/active"),
        api.get(`/summary/daily?tzOffsetMinutes=${tzOffsetMinutes}`),
        api.get(`/summary/weekly?tzOffsetMinutes=${tzOffsetMinutes}`),
        ...logRequests,
      ]);

      const mergedLogs = logPages.flatMap((res) => res.data.logs);
      const lastPageData = logPages[logPages.length - 1]?.data;

      setTasks(tasksRes.data.tasks);
      setLogs(mergedLogs);
      setHasMoreLogs(Boolean(lastPageData?.hasMore));
      setTotalLogs(lastPageData?.total ?? mergedLogs.length);
      setActiveLogs(activeRes.data.activeLogs);
      setSummary(summaryRes.data.summary);
      setWeeklySummary(weeklyRes.data.weekly);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreateTask = async (payload) => {
    setError("");
    try {
      await api.post("/tasks", payload);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create task");
    }
  };

  const handleUpdateTask = async (id, updates) => {
    setError("");
    try {
      await api.put(`/tasks/${id}`, updates);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update task");
    }
  };

  const handleDeleteTask = async (id) => {
    if (
      !window.confirm(
        "Delete this task? Deleting a task also deletes all of its time logs."
      )
    ) {
      return;
    }
    setError("");
    try {
      await api.delete(`/tasks/${id}`);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task");
    }
  };

  const handleStartTimer = async (taskId) => {
    if (startingTaskId) return;
    setError("");
    setStartingTaskId(taskId);
    try {
      await api.post(`/timelogs/start/${taskId}`);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not start timer");
    } finally {
      setStartingTaskId(null);
    }
  };

  const handleStopTimer = async (logId) => {
    setError("");
    try {
      await api.post(`/timelogs/stop/${logId}`);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not stop timer");
    }
  };

  const handleUpdateLog = async (logId, updates) => {
    setError("");
    try {
      await api.put(`/timelogs/${logId}`, updates);
      await fetchAll();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Could not update time log");
      return false;
    }
  };

  const handleDeleteLog = async (logId) => {
    if (!window.confirm("Delete this time log?")) {
      return;
    }
    setError("");
    try {
      await api.delete(`/timelogs/${logId}`);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete time log");
    }
  };

  const handleLoadMoreLogs = async () => {
    if (loadingMoreLogs || !hasMoreLogs) return;
    setLoadingMoreLogs(true);
    setError("");
    try {
      const nextPage = logsPage + 1;
      const { data } = await api.get(`/timelogs?page=${nextPage}&limit=${LOGS_PAGE_SIZE}`);
      setLogs((prev) => [...prev, ...data.logs]);
      setLogsPage(nextPage);
      logsPageRef.current = nextPage;
      setHasMoreLogs(Boolean(data.hasMore));
      setTotalLogs(data.total ?? 0);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load more time logs");
    } finally {
      setLoadingMoreLogs(false);
    }
  };

  const activeLogByTaskId = new Map(
    activeLogs.map((log) => [log.task?._id || log.task, log])
  );

  const filteredTasks = tasks.filter(
    (t) => statusFilter === "All" || t.status === statusFilter
  );

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {error && (
          <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <DailySummary summary={summary} activeLogs={activeLogs} />

        <WeeklySummary weekly={weeklySummary} />

        <TaskForm onCreateTask={handleCreateTask} />

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">Your Tasks ({filteredTasks.length})</h2>
            <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/80">
              {STATUS_TABS.map((tab) => {
                const count =
                  tab === "All"
                    ? tasks.length
                    : tasks.filter((t) => t.status === tab).length;
                const active = statusFilter === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    {tab} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
              No tasks in this view. Type something above like &quot;review PRs&quot; to get started!
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  activeLog={activeLogByTaskId.get(task._id)}
                  hasActiveTimer={activeLogs.length > 0}
                  isStarting={startingTaskId === task._id}
                  onStartTimer={handleStartTimer}
                  onStopTimer={handleStopTimer}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </section>

        <TimeLogList
          logs={logs}
          totalLogs={totalLogs}
          hasMore={hasMoreLogs}
          loadingMore={loadingMoreLogs}
          onLoadMore={handleLoadMoreLogs}
          onUpdateLog={handleUpdateLog}
          onDeleteLog={handleDeleteLog}
        />
      </main>
    </div>
  );
}
