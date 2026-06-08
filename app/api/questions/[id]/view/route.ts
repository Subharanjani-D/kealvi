import { supabase } from "@/lib/supabase";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { data, error: fetchError } = await supabase
    .from("questions")
    .select("view_count")
    .eq("id", id)
    .single();

  if (fetchError) {
    return Response.json(
      { error: fetchError.message },
      { status: 500 }
    );
  }

  const { error } = await supabase
    .from("questions")
    .update({
      view_count: (data?.view_count ?? 0) + 1,
    })
    .eq("id", id);

  if (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return Response.json({ success: true });
}
