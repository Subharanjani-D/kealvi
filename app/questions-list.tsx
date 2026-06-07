"use client";
import { useState, useEffect } from "react";
import { getVoterId } from "@/lib/voter";
type Question = {
  id: string;
  body: string;
  author: string | null;
  votes: number;
  is_pinned?: boolean;
  view_count?: number;
category?: string;
};

export default function QuestionsList({
  initialQuestions,
  initialHasMore,
}: {
  initialQuestions: Question[];
  initialHasMore: boolean;
}) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [draft, setDraft] = useState("");
const [category, setCategory] =
  useState("technical");
  const [query, setQuery] = useState("");
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  // Debounced search: wait 300ms after typing stops; each keystroke cancels
  // the previous timer, so "deploying" fires one request, not nine.
  useEffect(() => {
    const id = setTimeout(async () => {
      const url = query
        ? `/api/questions?q=${encodeURIComponent(query)}`
        : `/api/questions`;
      const res = await fetch(url);
      const data = await res.json();
      setQuestions(data.questions);
      setHasMore(data.hasMore);
    }, 300);

    return () => clearTimeout(id); // cancel the pending timer on each keystroke
  }, [query]);

  async function submit() {
    if (!draft.trim()) return;

    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
  body: draft,
  category,
}),    });
    const created = await res.json();

if (!res.ok) {
  alert(created.error);
  return;
}

    setQuestions((qs) => [{ ...created, votes: 0 }, ...qs]);
    setDraft("");
  }

  async function upvote(id: string) {
    // optimistic: assume success, update the UI now
    setQuestions((qs) =>
      qs.map((q) => (q.id === id ? { ...q, votes: q.votes + 1 } : q))
    );

    const res = await fetch(`/api/questions/${id}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voterId: getVoterId() }),
    });

    // server said no (already voted) — roll back
    if (!res.ok) {
      setQuestions((qs) =>
        qs.map((q) => (q.id === id ? { ...q, votes: q.votes - 1 } : q))
      );
    }
  }async function downvote(id: string) {
  setQuestions((qs) =>
    qs.map((q) =>
      q.id === id ? { ...q, votes: q.votes - 1 } : q
    )
  );

  const res = await fetch(`/api/questions/${id}/downvote`, {
    method: "POST",
  });

  if (!res.ok) {
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === id ? { ...q, votes: q.votes + 1 } : q
      )
    );
  }
}
async function togglePin(id: string) {
  const res = await fetch(
    `/api/questions/${id}/pin`,
    {
      method: "POST",
    }
  );

  if (res.ok) {
    window.location.reload();
  }
}
  async function loadMore() {
    setLoading(true);
    const res = await fetch(`/api/questions?offset=${questions.length}`);
    const data = await res.json();
    setQuestions((qs) => [...qs, ...data.questions]);
    setHasMore(data.hasMore);
    setLoading(false);
  }
const technicalQuestions = questions.filter(
  (q) => q.category === "technical"
);

const nonTechnicalQuestions = questions.filter(
  (q) => q.category === "non-technical"
);
  return (
    <div className="space-y-5">
      {/* Ask box */}
      <div className="rounded-2xl border bg-surface p-4 shadow-sm">
        <div className="flex gap-2">
<select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
  className="rounded-xl border px-3 py-2"
>
  <option value="technical">
    Technical
  </option>

  <option value="non-technical">
    Non-Technical
  </option>
</select>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Ask a question…"
            className="flex-1 rounded-xl border bg-background px-4 py-2.5 text-sm outline-none placeholder:text-muted focus:border-brand"
          />
          <button
            onClick={submit}
            className="rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-strong"
          >
            Ask
          </button>
        </div>
      </div>

      {/* Search + hydration status */}
      <div className="flex items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions…"
          className="w-full flex-1 rounded-xl border bg-surface px-4 py-2.5 text-sm outline-none placeholder:text-muted focus:border-brand"
        />
        <span className="shrink-0 text-xs text-muted">
          {hydrated ? "Interactive ✓" : "Loading interactivity…"}
        </span>
      </div>

      {/* Questions */}
      <ul className="space-y-3">
        <h2 className="mb-3 text-lg font-semibold">
  💻 Technical Questions
</h2>

{technicalQuestions.map((q) => (
          <li
            key={q.id}
            className="flex items-start gap-3 rounded-2xl border bg-surface p-4 shadow-sm transition-shadow hover:shadow-md"
          >
           <div className="flex flex-col items-center gap-1">
  <button
    onClick={() => upvote(q.id)}
    className="rounded-xl border px-3 py-1"
  >
    ▲
  </button>

  <span className="text-sm font-semibold">
    {q.votes}
  </span>

  <button
    onClick={() => downvote(q.id)}
    className="rounded-xl border px-3 py-1"
  >
    ▼
  </button>
</div>

            <div className="min-w-0 flex-1 pt-0.5">
  <div className="mb-2 flex justify-end">
<button 
  onClick={() => togglePin(q.id)}
  className="rounded border px-2 py-1 text-sm hover:bg-gray-100"
>
  {q.is_pinned ? (
    <span className="flex items-center gap-1">
       📌 Unpin
    </span>
  ) : (
    <span className="flex items-center gap-1">
       📌 Pin
    </span>
  )}
</button>
  </div>
  <div>
  {q.is_pinned && (
    <span className="mb-1 inline-block rounded bg-yellow-100 px-2 py-1 text-xs font-semibold">
      📌 Pinned
    </span>
  )}

  <p className="leading-snug">{q.body}</p>
</div>
  <div className="mt-2 flex items-center gap-3 text-xs text-muted">
    <span>👀 {q.view_count ?? 0}</span>
  </div>

  {q.author && (
    <p className="mt-1.5 text-xs text-muted">{q.author}</p>
  )}
</div>
</li>
        ))}

        <h2 className="mb-3 mt-8 text-lg font-semibold">
          🌟 Non-Technical Questions
        </h2>

       {nonTechnicalQuestions.map((q) => (
  <li
    key={q.id}
    className="flex items-start gap-3 rounded-2xl border bg-surface p-4 shadow-sm transition-shadow hover:shadow-md"
  >
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={() => upvote(q.id)}
        className="rounded-xl border px-3 py-1"
      >
        ▲
      </button>

      <span className="text-sm font-semibold">
        {q.votes}
      </span>

      <button
        onClick={() => downvote(q.id)}
        className="rounded-xl border px-3 py-1"
      >
        ▼
      </button>
    </div>

    <div className="min-w-0 flex-1 pt-0.5">
      <div className="mb-2 flex justify-end">
        <button
          onClick={() => togglePin(q.id)}
          className="rounded border px-2 py-1 text-sm hover:bg-gray-100"
        >
          {q.is_pinned ? "📌 Unpin" : "📌 Pin"}
        </button>
      </div>

      {q.is_pinned && (
        <span className="mb-1 inline-block rounded bg-yellow-100 px-2 py-1 text-xs font-semibold">
          📌 Pinned
        </span>
      )}

      <p className="leading-snug">{q.body}</p>

      <div className="mt-2 flex items-center gap-3 text-xs text-muted">
        <span>👀 {q.view_count ?? 0}</span>
      </div>

      {q.author && (
        <p className="mt-1.5 text-xs text-muted">
          {q.author}
        </p>
      )}
    </div>
  </li>
))}
      </ul>

      {questions.length === 0 && (
        <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted">
          No questions yet — be the first to ask.
        </p>
      )}

      {hasMore && (
        <div className="flex justify-center">
          <button
            onClick={loadMore}
            disabled={loading}
            className="rounded-xl border bg-surface px-5 py-2.5 text-sm font-medium transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
          >
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
