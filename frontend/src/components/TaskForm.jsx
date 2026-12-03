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
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder='Type naturally, e.g. "follow up with designer"'
          className="flex-1 rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700"
        />
        <button
          type="submit"
          disabled={submitting || !rawInput.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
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
