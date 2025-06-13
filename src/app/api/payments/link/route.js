import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/utils/supabase/service";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const slotId = searchParams.get("slotId");

  if (!slotId) {
    return NextResponse.json({ error: "Missing slotId" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("deposits")
    .select("url")
    .eq("slot_id", slotId)
    .single(); // Assuming one deposit per slot

  

  if (error) {
    console.log("error", error, slotId)
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "URL not found" }, { status: 404 });
  }

  return NextResponse.json({ url: data.url });
}
