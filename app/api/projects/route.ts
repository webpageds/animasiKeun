import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const projectSchema = z.object({
  title: z.string().trim().min(1).max(120),
  prompt: z.string().trim().max(5000).optional().default(""),
  video_mode: z.enum(["cartoon","explainer","motion","hybrid"]).default("cartoon"),
  aspect_ratio: z.enum(["9:16","16:9","1:1"]).default("9:16"),
  duration_seconds: z.number().int().min(1).max(900).default(30),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data, error } = await supabase.from("projects").select("id,title,prompt,video_mode,aspect_ratio,duration_seconds,status,created_at,updated_at").order("updated_at", { ascending: false }).limit(50);
    if (error) throw error;
    return NextResponse.json({ projects: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal memuat proyek." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = projectSchema.parse(await request.json());
    const { data, error } = await supabase.from("projects").insert({ ...payload, user_id: user.id }).select("id,title,prompt,video_mode,aspect_ratio,duration_seconds,status,created_at,updated_at").single();
    if (error) throw error;
    return NextResponse.json({ project: data }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Data proyek tidak valid.", details: error.flatten() }, { status: 400 });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal membuat proyek." }, { status: 500 });
  }
}
