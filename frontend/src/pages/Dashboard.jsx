import { useCallback, useEffect, useRef, useState } from "react";
import { CheckSquare, Search } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import AppShell from "../components/AppShell";
import TaskForm from "../components/TaskForm";
import TaskCard from "../components/TaskCard";
import DailySummary from "../components/DailySummary";
import WeeklySummary from "../components/WeeklySummary";
import InsightsOverview from "../components/InsightsOverview";
import TimeLogList from "../components/TimeLogList";
import Toast from "../components/ui/Toast";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";
import { TaskRowSkeleton } from "../components/ui/Skeleton";

const STATUS_TABS = ["All", "Pending", "In Progress", "Completed"];
const LOGS_PAGE_SIZE = 20;

const getGreeting = () => {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
};

const formatTodayPill = () =>
  new Date().toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("today");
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
  const [searchQuery, setSearchQuery] = useState("");
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startingTaskId, setStartingTaskId] = useState(null);
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    id: null,
    loading: false,
  });

  const addToast = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchAll = useCallback(async () => {
    try {
      const tzOffsetMinutes = new Date().getTimezoneOffset();
      const pagesToFetch = logsPageRef.current;
      const logRequests = Array.from({ length: pagesToFetch }, (_, idx) =>
        api.get(`/timelogs?page=${idx + 1}&limit=${LOGS_PAGE_SIZE}`)
      );

      const [tasksRes, activeRes, summaryRes, weeklyRes, ...logPages] =
        await Promise.all([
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
      addToast(
        err.response?.data?.message || "Failed to load dashboard data",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreateTask = async (payload) => {
    try {
      await api.post("/tasks", payload);
      await fetchAll();
      addToast("Task created.");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Could not create task",
        "error"
      );
    }
  };

  const handleUpdateTask = async (id, updates) => {
    try {
      await api.put(`/tasks/${id}`, updates);
      await fetchAll();
      addToast("Task updated.");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Could not update task",
        "error"
      );
    }
  };

  const requestDeleteTask = (id) => {
    setConfirmState({ open: true, type: "task", id, loading: false });
  };

  const requestDeleteLog = (id) => {
    setConfirmState({ open: true, type: "log", id, loading: false });
  };

  const handleConfirmDelete = async () => {
    const { type, id } = confirmState;
    if (!id) return;
    setConfirmState((s) => ({ ...s, loading: true }));
    try {
      if (type === "task") {
        await api.delete(`/tasks/${id}`);
        addToast("Task and its time logs deleted.");
      } else {
        await api.delete(`/timelogs/${id}`);
        addToast("Time log deleted.");
      }
      await fetchAll();
      setConfirmState({ open: false, type: null, id: null, loading: false });
    } catch (err) {
      addToast(
        err.response?.data?.message || "Delete failed",
        "error"
      );
      setConfirmState((s) => ({ ...s, loading: false }));
    }
  };

  const handleStartTimer = async (taskId) => {
    if (startingTaskId) return;
    setStartingTaskId(taskId);
    try {
      await api.post(`/timelogs/start/${taskId}`);
      await fetchAll();
    } catch (err) {
      addToast(
        err.response?.data?.message || "Could not start timer",
        "error"
      );
    } finally {
      setStartingTaskId(null);
    }
  };

  const handleStopTimer = async (logId) => {
    try {
      await api.post(`/timelogs/stop/${logId}`);
      await fetchAll();
      addToast("Session saved.");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Could not stop timer",
        "error"
      );
    }
  };

  const handleUpdateLog = async (logId, updates) => {
    try {
      await api.put(`/timelogs/${logId}`, updates);
      await fetchAll();
      addToast("Time log updated.");
      return true;
    } catch (err) {
      addToast(
        err.response?.data?.message || "Could not update time log",
        "error"
      );
      return false;
    }
  };

  const handleLoadMoreLogs = async () => {
    if (loadingMoreLogs || !hasMoreLogs) return;
    setLoadingMoreLogs(true);
    try {
      const nextPage = logsPage + 1;
      const { data } = await api.get(
        `/timelogs?page=${nextPage}&limit=${LOGS_PAGE_SIZE}`
      );
      setLogs((prev) => [...prev, ...data.logs]);
      setLogsPage(nextPage);
      logsPageRef.current = nextPage;
      setHasMoreLogs(Boolean(data.hasMore));
      setTotalLogs(data.total ?? 0);
    } catch (err) {
      addToast(
        err.response?.data?.message || "Could not load more time logs",
        "error"
      );
    } finally {
      setLoadingMoreLogs(false);
    }
  };

  const activeLogByTaskId = new Map(
    activeLogs.map((log) => [log.task?._id || log.task, log])
  );
  const currentActiveLog = activeLogs[0] || null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTasks = tasks.filter((t) => {
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    const matchesQuery =
      !normalizedQuery ||
      t.title.toLowerCase().includes(normalizedQuery) ||
      (t.description || "").toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  const renderTaskList = (list, emptyTitle, emptyDesc) => {
    if (loading) return <TaskRowSkeleton count={3} />;
    if (list.length === 0) {
      return (
        <EmptyState
          icon={CheckSquare}
          title={emptyTitle}
          description={emptyDesc}
          actionLabel={
            statusFilter !== "All" || searchQuery ? "Reset filters" : undefined
          }
          onAction={
            statusFilter !== "All" || searchQuery
              ? () => {
                  setStatusFilter("All");
                  setSearchQuery("");
                }
              : undefined
          }
        />
      );
    }
    return (
      <div className="space-y-2.5">
        {list.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            activeLog={activeLogByTaskId.get(task._id)}
            hasActiveTimer={activeLogs.length > 0}
            isStarting={startingTaskId === task._id}
            onStartTimer={handleStartTimer}
            onStopTimer={handleStopTimer}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={requestDeleteTask}
          />
        ))}
      </div>
    );
  };

  const inQueueCount = tasks.filter((t) => t.status !== "Completed").length;
  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        onLogout={logout}
        activeLog={currentActiveLog}
        onStopTimer={handleStopTimer}
      >
        {activeTab === "today" && (
          <div className="space-y-4">
            {/* Editorial Greeting Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="font-serif text-3xl tracking-tight text-cockpit-text sm:text-4xl">
                  {getGreeting()}, {firstName}
                </h1>
                <p className="mt-0.5 text-xs text-cockpit-muted">
                  {inQueueCount === 0
                    ? "All caught up for today"
                    : `${inQueueCount} ${inQueueCount === 1 ? "task" : "tasks"} left in your queue`}
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full border border-cockpit-border bg-cockpit-surface px-3.5 py-1 text-xs font-medium text-cockpit-muted">
                {formatTodayPill()}
              </span>
            </div>

            <TaskForm onCreateTask={handleCreateTask} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <DailySummary summary={summary} activeLogs={activeLogs} />
              </div>

              <section className="space-y-3 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wider text-cockpit-muted">
                    Focus Queue ({filteredTasks.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("tasks")}
                    className="text-xs font-semibold text-accent-violet hover:underline"
                  >
                    Manage all &rarr;
                  </button>
                </div>

                {/* Pill Status Filter */}
                <div className="flex flex-wrap gap-1.5">
                  {STATUS_TABS.map((tab) => {
                    const count =
                      tab === "All"
                        ? tasks.length
                        : tasks.filter((t) => t.status === tab).length;
                    const active = statusFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setStatusFilter(tab)}
                        className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors duration-cockpit ${
                          active
                            ? "border-accent-violet bg-accent-violet text-white"
                            : "border-cockpit-border bg-cockpit-surface text-cockpit-muted hover:text-cockpit-text"
                        }`}
                      >
                        {tab} ({count})
                      </button>
                    );
                  })}
                </div>

                {renderTaskList(
                  filteredTasks,
                  "No tasks yet",
                  'Capture your first task above — try "follow up with designer".'
                )}
              </section>
            </div>
          </div>
        )}

        {activeTab === "tasks" && (
          <div className="space-y-5">
            <div>
              <h1 className="font-serif text-3xl tracking-tight text-cockpit-text sm:text-4xl">
                Tasks
              </h1>
              <p className="mt-0.5 text-xs text-cockpit-muted">
                Search, filter, and manage all your tasks
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cockpit-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  aria-label="Search tasks"
                  className="min-h-[44px] w-full rounded-cockpit border border-cockpit-border bg-cockpit-surface py-2 pl-9 pr-3 text-sm text-cockpit-text placeholder:text-cockpit-muted focus:border-accent-violet focus:outline-none sm:min-h-[38px]"
                />
              </div>

              <div className="flex flex-wrap gap-1 rounded-cockpit border border-cockpit-border bg-cockpit-surface p-1">
                {STATUS_TABS.map((tab) => {
                  const count =
                    tab === "All"
                      ? tasks.length
                      : tasks.filter((t) => t.status === tab).length;
                  const active = statusFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold transition-colors duration-cockpit ${
                        active
                          ? "bg-accent-violet text-white"
                          : "text-cockpit-muted hover:text-cockpit-text"
                      }`}
                    >
                      {tab} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {renderTaskList(
              filteredTasks,
              "No matching tasks",
              "Try clearing your search or status filter, or add a new task above."
            )}
          </div>
        )}

        {activeTab === "timelogs" && (
          <div className="space-y-5">
            <div>
              <h1 className="font-serif text-3xl tracking-tight text-cockpit-text sm:text-4xl">
                Time Logs
              </h1>
              <p className="mt-0.5 text-xs text-cockpit-muted">
                Review, edit, or clean up your recorded focus sessions
              </p>
            </div>

            <TimeLogList
              logs={logs}
              totalLogs={totalLogs}
              hasMore={hasMoreLogs}
              loadingMore={loadingMoreLogs}
              onLoadMore={handleLoadMoreLogs}
              onUpdateLog={handleUpdateLog}
              onDeleteLog={requestDeleteLog}
            />
          </div>
        )}

        {activeTab === "insights" && (
          <div className="space-y-5">
            <div>
              <h1 className="font-serif text-3xl tracking-tight text-cockpit-text sm:text-4xl">
                Insights
              </h1>
              <p className="mt-0.5 text-xs text-cockpit-muted">
                Weekly focus trends, top tracked tasks, and completion breakdown
              </p>
            </div>

            <WeeklySummary weekly={weeklySummary} />
            <InsightsOverview tasks={tasks} />
          </div>
        )}
      </AppShell>

      <Toast toasts={toasts} onDismiss={dismissToast} />

      <ConfirmDialog
        open={confirmState.open}
        title={
          confirmState.type === "task" ? "Delete this task?" : "Delete this time log?"
        }
        message={
          confirmState.type === "task"
            ? "Deleting a task also permanently deletes all of its associated time logs."
            : "This time session will be permanently removed from your history."
        }
        loading={confirmState.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() =>
          setConfirmState({ open: false, type: null, id: null, loading: false })
        }
      />
    </>
  );
}
