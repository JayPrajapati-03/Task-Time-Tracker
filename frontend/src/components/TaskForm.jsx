import { useState } from "react";
import { Plus, Sparkles } from "lucide-react";

export default function TaskForm({ onCreateTask }) {
  const [rawInput, setRawInput] = useState("");
  const [useAI, setUseAI] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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
      className="rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder='What are you working on? e.g. "follow up with designer"'
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:focus:bg-slate-900"
        />
        <button
          type="submit"
          disabled={submitting || !rawInput.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {submitting ? (useAI ? "Enhancing..." : "Adding...") : "Add Task"}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={useAI}
            onChange={(e) => setUseAI(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            Enhance title &amp; description with AI
          </span>
        </label>
        <span>Natural language supported</span>
      </div>
    </form>
  );
}
