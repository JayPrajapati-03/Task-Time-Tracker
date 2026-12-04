import { useEffect, useRef, useState } from "react";
import { Plus, Sparkles } from "lucide-react";

export default function TaskForm({ onCreateTask }) {
  const [rawInput, setRawInput] = useState("");
  const [useAI, setUseAI] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== "/") return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rawInput.trim()) return;
    setSubmitting(true);
    try {
      await onCreateTask({ rawInput: rawInput.trim(), useAI });
      setRawInput("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-4 transition-colors duration-cockpit"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder='Quick capture — press "/" to focus, e.g. "follow up with designer"'
            aria-label="Quick capture task"
            className="min-h-[44px] w-full rounded-cockpit border border-cockpit-border bg-cockpit-raised px-4 py-2.5 pr-10 text-sm text-cockpit-text placeholder:text-cockpit-muted transition-colors duration-cockpit focus:border-accent-violet focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-cockpit-border bg-cockpit-surface px-1.5 py-0.5 font-mono text-[11px] text-cockpit-muted sm:inline-block">
            /
          </kbd>
        </div>
        <button
          type="submit"
          disabled={submitting || !rawInput.trim()}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-cockpit bg-accent-violet px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-cockpit hover:bg-accent-violet-hover disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {submitting ? (useAI ? "Enhancing..." : "Adding...") : "Add Task"}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-cockpit-muted">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={useAI}
            onChange={(e) => setUseAI(e.target.checked)}
            className="h-4 w-4 rounded border-cockpit-border accent-accent-violet"
          />
          <span className="inline-flex items-center gap-1 font-medium text-cockpit-text">
            <Sparkles className="h-3.5 w-3.5 text-accent-violet" />
            Enhance title &amp; description with AI
          </span>
        </label>
        <span>Natural language supported</span>
      </div>
    </form>
  );
}
