import {
  BarChart3,
  CheckSquare,
  Clock,
  History,
  LogOut,
  Sun,
} from "lucide-react";
import PersistentTimerBar from "./PersistentTimerBar";

const NAV_ITEMS = [
  { id: "today", label: "Today", icon: Sun },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "timelogs", label: "Time Logs", icon: History },
  { id: "insights", label: "Insights", icon: BarChart3 },
];

export default function AppShell({
  activeTab,
  onTabChange,
  user,
  onLogout,
  activeLog,
  onStopTimer,
  children,
}) {
  return (
    <div className="min-h-screen bg-cockpit-bg text-cockpit-text md:flex">
      {/* Desktop Left Sidebar (240px) */}
      <aside className="hidden w-[240px] shrink-0 flex-col justify-between border-r border-cockpit-border bg-cockpit-raised p-4 md:sticky md:top-0 md:flex md:h-screen">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-violet text-white">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight">
                PulseTrack
              </span>
              <span className="block text-[11px] text-cockpit-muted">
                Focus Cockpit
              </span>
            </div>
          </div>

          <nav aria-label="Main navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex w-full items-center gap-3 rounded-cockpit px-3.5 py-2.5 text-sm transition-all duration-cockpit ${
                    isActive
                      ? "bg-accent-violet font-semibold text-white shadow-sm"
                      : "font-medium text-cockpit-muted hover:bg-white/70 hover:text-cockpit-text"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {user && (
          <div className="space-y-2 border-t border-cockpit-border pt-4">
            <div className="flex items-center gap-2.5 px-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cockpit-raised text-xs font-semibold text-cockpit-text">
                {user.name?.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-cockpit-text">
                  {user.name}
                </p>
                <p className="truncate text-xs text-cockpit-muted">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-2.5 rounded-cockpit px-3 py-2 text-sm font-medium text-cockpit-muted transition-colors duration-cockpit hover:bg-cockpit-raised hover:text-accent-danger"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-cockpit-border bg-cockpit-surface px-4 py-2.5 md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-violet text-white">
            <Clock className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight">PulseTrack</span>
        </div>
        {user && (
          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-cockpit px-2.5 text-xs font-medium text-cockpit-muted hover:bg-cockpit-raised hover:text-accent-danger"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        )}
      </header>

      {/* Main Content Area (up to 1280px) */}
      <div className="min-w-0 flex-1 pb-20 md:pb-8">
        <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-4 sm:px-6 sm:py-6">
          {(activeLog || activeTab !== "tasks") && (
            <PersistentTimerBar
              activeLog={activeLog}
              onStopTimer={onStopTimer}
              onInviteFocus={
                activeTab !== "tasks" ? () => onTabChange("tasks") : undefined
              }
            />
          )}
          {children}
        </div>
      </div>

      {/* Mobile Bottom Navigation (44px+ touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t border-cockpit-border bg-cockpit-surface md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors duration-cockpit ${
                isActive ? "text-accent-violet" : "text-cockpit-muted"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
