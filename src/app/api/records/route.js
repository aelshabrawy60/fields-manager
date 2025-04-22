import { NextResponse } from "next/server";
import { supabase } from '@/lib/supabase';

export async function POST(request) {
    let body;

    try {
        body = await request.json();
    } catch (error) {
        return NextResponse.json({ 
            error: "Invalid request body",
            details: "Request body must be valid JSON"
        }, { status: 400 });
    }

    // Validate required parameters
    const requiredParams = ['groupId'];
    const missingParams = requiredParams.filter(param => !body[param]);

    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 });
    }

    const { groupId, filter } = body;

    const records = await getRecords(groupId, filter);
    const reset = await resetUnseenCount(groupId)

    return NextResponse.json({ records }, { status: 200 });
}

async function getRecords(groupId, filter) {
    let query = supabase.from("activity_log_with_status").select("*").eq("group_id", groupId);

    if (filter) {
        const now = new Date();
        let fromDate;

        switch (filter) {
            case "24h":
                fromDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
                break;
            case "1w":
                fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case "1m":
                fromDate = new Date(now.setMonth(now.getMonth() - 1));
                break;
            default:
                fromDate = null;
        }

        if (fromDate) {
            query = query.gte("created_at", fromDate.toISOString());
        }
    }

    const { data, error } = await query;

    if (error) {
        console.log(error);
    }

    return data;
}


async function resetUnseenCount(groupId) {
    try {
      const { error } = await supabase
        .from("Group")
        .update({ unseen_count: 0 })
        .eq("id", groupId);

      if (error) {
        console.error("Error resetting unseen count:", error);
        return;
      }

    } catch (err) {
      console.error("Failed to reset unseen count:", err);
    }
}