import { NextResponse } from "next/server";
import { supabaseAdmin } from '../../../../../utils/supabase/service'

// Helper to fetch subscription data
export async function fetchData(groupId) {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("subscription_end_date, free_trial, subscription_type")
    .eq("group_id", groupId)
    .eq("role", "owner")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

// GET API route
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get("groupId");

    if (!groupId) {
      return NextResponse.json({ error: "Missing groupId" }, { status: 400 });
    }

    const data = await fetchData(groupId);
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
