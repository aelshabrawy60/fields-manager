
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';


/**
 * READ - GET endpoint to retrieve all withdrawals for a group
 * @param {Request} request
 * @returns {Promise<NextResponse>}
*/

export async function GET(request) {
    try {
      // Get group ID from URL parameters
      const url = new URL(request.url);
      const groupId = url.searchParams.get('groupId');
      
      // Validate group ID
      if (!groupId) {
        return NextResponse.json(
          { error: 'Group ID is required' },
          { status: 400 }
        );
      }
      
      // Get withdrawals for the group
      const deposits = await getDepositsByGroupId(groupId);
      
      return NextResponse.json(
        { deposits },
        { status: 200 }
      );
    } catch (error) {
      console.error('Error retrieving withdrawals:', error);
      return NextResponse.json(
        { error: 'Failed to retrieve withdrawals' },
        { status: 500 }
      );
    }
}


async function getDepositsByGroupId(groupId) {
    const { data, error } = await supabase
      .from("DownPayments")
      .select("created_at, amount, client_phone, slot_id, client_phone")
      .eq("group_id", groupId)
      .eq("status", "confirmed")
    
    if (error) {
        console.log(error);
        return [];
    }
    
    return data;
}