import { NextResponse } from "next/server";
import { supabase } from '@/lib/supabase';

// Consider adding caching with an appropriate TTL if this data doesn't change frequently
let botsCache = null;
let lastFetched = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds

export async function GET() {
    try {
        const bots = await getCachedBots();
        
        // Process welcome messages
        bots.forEach(bot => {
            if (bot.welcome_message && bot.service_phone) {
                bot.welcome_message = `${bot.welcome_message}\n\n اذا واجهتك اي مشكلة يرجي التواصل علي الرقم التالي : ${bot.service_phone}`;
            }
        });
        
        return NextResponse.json({ bots }, { status: 200 });
    } catch (error) {
        console.error("Error fetching bots:", error);
        return NextResponse.json({ 
            error: "Failed to fetch bots",
            details: error.message 
        }, { status: 500 });
    }
}

async function getCachedBots() {
    // Return cached data if valid
    if (botsCache && (Date.now() - lastFetched) < CACHE_TTL) {
        return botsCache;
    }
    
    // Otherwise fetch fresh data
    const { data, error } = await supabase
        .from("Bots")
        .select("group_id, phone_id, id, phone_number, token, fields, welcome_message, private, service_phone, channel_id")
        .eq("type", "whatsapp")
        .eq("active", true);

    if (error) {
        throw error;
    }
    
    // Update cache
    botsCache = data;
    lastFetched = Date.now();
    
    return data;
}