// app/api/payment/confirm/route.js
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase'


export async function POST(request) {
    try {
        // Calculate the timestamp for 24 hours ago
        const twentyFourHoursAgo = new Date();
        twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);
        const twentyFourHoursAgoISOString = twentyFourHoursAgo.toISOString();
        // Query the DownPayments table for all entries from the past 24 hours
        const { data: downPayments, error: fetchError } = await supabase.from('DownPayments').select('*').gte('created_at', twentyFourHoursAgoISOString);
        if (fetchError) throw fetchError;
        // Process results and track operations
        const results = {
            processed: 0,
            deleted: 0,
            updated: 0,
            skipped: 0,
            errors: 0,
            details: []
        };
        // Process each row based on its status
        for (const payment of downPayments){
            try {
            if (payment.status === 'pending') {
                // Delete the corresponding slot if status is pending
                const { error: deleteError } = await supabase.from('Slots').delete().eq('id', payment.slot_id);
                if (deleteError) throw deleteError;
            } else if (payment.status === 'confirmed') {
                // Update the slot status to confirmed
                const { error: updateError } = await supabase.from('Slots').update({
                status: 'confirmed'
                }).eq('id', payment.slot_id);
                if (updateError) throw updateError;
            }
            } catch (rowError) {}
        }
        // Return the results
        return new Response(JSON.stringify({
            success: true,
            message: `Processed ${results.processed} down payments (${results.deleted} deleted, ${results.updated} updated, ${results.skipped} skipped, ${results.errors} errors)`,
            results
        }), {
            headers: {
            'Content-Type': 'application/json'
            },
            status: 200
        });
    } catch (error) {
        return new Response(JSON.stringify({
            success: false,
            message: 'An error occurred while processing down payments',
            error: error.message
        }), {
            headers: {
            'Content-Type': 'application/json'
            },
            status: 400
        });
    }
}