import { AlertCircle, CheckCircle2, X } from "lucide-react";

export default function Toast({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 md:bottom-6 md:right-6"
    >
      {toasts.map((toast) => {
        const isError = toast.type === "error";
        return (
          <div
            key={toast.id}
            role={isError ? "alert" : "status"}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-cockpit-lg border bg-cockpit-surface p-3.5 shadow-lg transition-all duration-cockpit ${
              isError
                ? "border-accent-danger/40 text-cockpit-text"
                : "border-accent-mint/40 text-cockpit-text"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isError ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent-danger" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-mint" />
              )}
              <p className="text-sm leading-snug">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-cockpit-muted transition-colors duration-cockpit hover:bg-cockpit-raised hover:text-cockpit-text"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
