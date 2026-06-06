import { supabase } from "@/lib/supabase";

export async function getQuestionsPage(offset: number, limit: number) {
  const { data, error } = await supabase
    .from("questions")
     .select(
  "id, body, author, category, created_at, is_pinned, view_count, votes(count)"
)
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit);

  if (error) throw new Error(error.message);

  const rows = (data ?? []).map((q) => ({
    id: q.id,
    body: q.body,
    author: q.author,
    is_pinned: q.is_pinned,
    view_count: q.view_count,
    votes: q.votes?.[0]?.count ?? 0,
  }));

  const hasMore = rows.length > limit;

  return {
    questions: rows.slice(0, limit),
    hasMore,
  };
}

export async function searchQuestions(q: string, limit: number) {
const rows = (data ?? []).map((q) => ({
  id: q.id,
  body: q.body,
  author: q.author,
  category: q.category,
  is_pinned: q.is_pinned,
  view_count: q.view_count,
  votes: q.votes?.[0]?.count ?? 0,
})); 
 const { data, error } = await supabase
    .from("questions")
    .select(
      "id, body, author, created_at, is_pinned, view_count, votes(count)"
    )
    .textSearch("body", q, {
      type: "websearch",
      config: "english",
    })
    .limit(limit);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    body: row.body,
    author: row.author,
    is_pinned: row.is_pinned,
    view_count: row.view_count,
    votes: row.votes?.[0]?.count ?? 0,
  }));
}
