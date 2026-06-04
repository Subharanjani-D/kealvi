import { supabase } from "@/lib/supabase";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: questionId } = await params;
  const { voterId } = await req.json();

  const { error } = await supabase
    .from("votes")
 .insert({
  question_id: questionId,
  vote_type: 1,
});

  if (error) {
    console.error("VOTE ERROR:", error);

    if (error.code === "23505") {
      return Response.json({ error: "already voted" }, { status: 409 });
    }

    return Response.json(
      {
        error: error.message,
        code: error.code,
        details: error.details,
      },
      { status: 500 }
    );
  }

  return Response.json({ ok: true });
}
