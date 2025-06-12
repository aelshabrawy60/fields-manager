import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/utils/supabase/service";
import { confirmDeposit } from "@/utils/payments/helpers";

function getDateRange(filter, fromDate, toDate) {
    const now = new Date();
    let startDate, endDate;

    // If custom date range is provided
    if (fromDate && toDate) {
        startDate = new Date(fromDate);
        endDate = new Date(toDate);
        // Set end date to end of day
        endDate.setHours(23, 59, 59, 999);
        return { startDate: startDate.toISOString(), endDate: endDate.toISOString() };
    }

    // If only fromDate is provided
    if (fromDate && !toDate) {
        startDate = new Date(fromDate);
        endDate = new Date(now);
        endDate.setHours(23, 59, 59, 999);
        return { startDate: startDate.toISOString(), endDate: endDate.toISOString() };
    }

    // If only toDate is provided
    if (!fromDate && toDate) {
        endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);
        return { startDate: null, endDate: endDate.toISOString() };
    }

    // Predefined filters
    switch (filter) {
        case 'last24hours':
            startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            break;
        case 'last7days':
        case 'lastweek':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
        case 'last30days':
        case 'lastmonth':
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
        case 'last90days':
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
        case 'last6months':
            startDate = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
            break;
        case 'lastyear':
            startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
            break;
        case 'thisweek':
            startDate = new Date(now);
            startDate.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
            startDate.setHours(0, 0, 0, 0);
            break;
        case 'thismonth':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case 'thisyear':
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
        case 'today':
            startDate = new Date(now);
            startDate.setHours(0, 0, 0, 0);
            break;
        case 'yesterday':
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 1);
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date(startDate);
            endDate.setHours(23, 59, 59, 999);
            return { startDate: startDate.toISOString(), endDate: endDate.toISOString() };
        default:
            return { startDate: null, endDate: null };
    }

    endDate = new Date(now);
    return { 
        startDate: startDate ? startDate.toISOString() : null, 
        endDate: endDate.toISOString() 
    };
}

async function fetchPayments(groupId, dateFilter, fromDate, toDate) {
    let query = supabaseAdmin
        .from("deposits")
        .select("* , Fields(id, name), Slots (id, name, phone)")
        .eq("group_id", groupId)
        .in("status", ["confirmed", "client_confirmed"])
        .gt("amount", 0);

    // Apply date filters
    const { startDate, endDate } = getDateRange(dateFilter, fromDate, toDate);
    
    if (startDate) {
        query = query.gte("created_at", startDate);
    }
    
    if (endDate) {
        query = query.lte("created_at", endDate);
    }

    // Always order by latest first
    query = query.order("created_at", { ascending: false });

    const { data, error } = await query;

    if (error) {
        console.log("error", error);
        return null;
    }

    console.log("payments", data);
    return data;
}

export async function POST(request) {
    const { bookId } = await request.json();

    try {
        const result = await confirmDeposit(bookId);

        if (!result) {
            return NextResponse.json({ success: false, message: result.message }, { status: 400 });
        }
        
        return NextResponse.json({ success: true, data: result});

    } catch (error) {
        console.error("Error in confirming:", error);
        return NextResponse.json({ success: false, message: "Unexpected error confirming." }, { status: 500 });
    }
}

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get("groupId");
    const dateFilter = searchParams.get("filter"); // e.g., 'last24hours', 'lastweek', etc.
    const fromDate = searchParams.get("fromDate"); // ISO date string or YYYY-MM-DD
    const toDate = searchParams.get("toDate"); // ISO date string or YYYY-MM-DD

    // Validate required parameters
    if (!groupId) {
        return NextResponse.json(
            { success: false, message: "groupId is required" }, 
            { status: 400 }
        );
    }

    try {
        const result = await fetchPayments(groupId, dateFilter, fromDate, toDate);

        return NextResponse.json(
            result
                ? { success: true, data: result }
                : { success: false, message: "No data found" }, 
            { status: result ? 200 : 404 }
        );
    } catch (error) {
        console.error("Error in fetching payments:", error);
        return NextResponse.json(
            { success: false, message: "Unexpected error occurred while fetching payments." }, 
            { status: 500 }
        );
    }
}