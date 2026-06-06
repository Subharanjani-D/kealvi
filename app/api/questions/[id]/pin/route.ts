import { supabase } from "@/lib/supabase";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { data, error: readError } = await supabase
    .from("questions")
    .select("is_pinned")
    .eq("id", id)
    .single();

  if (readError) {
    return Response.json(
      { error: readError.message },
      { status: 500 }
    );
  }

  const { error } = await supabase
    .from("questions")
    .update({
      is_pinned: !data.is_pinned,
    })
    .eq("id", id);

  if (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return Response.json({
    success: true,
    pinned: !data.is_pinned,
  });
}
