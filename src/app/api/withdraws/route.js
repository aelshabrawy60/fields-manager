import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

/**
 * CREATE - POST endpoint to create a new withdrawal using a database function
 * @param {Request} request
 * @returns {Promise<NextResponse>}
*/
export async function POST(request) {
    // Initialize Supabase client for server-side operations
    // Use createRouteHandlerClient or createServerComponentClient depending on your context
    // Or directly use service role if appropriate for backend logic

    try {
        // Parse request body
        const body = await request.json();

        // Extract parameters
        // Ensure amount is treated as a number
        const groupId = body.groupId;
        const amount = parseFloat(body.amount); // Convert amount to number explicitly
        const methode = body.methode;
        const methodeId = body.methodeId; // Ensure this matches the expected type in DB function

        // --- Basic Validation ---
        if (!groupId || !amount || typeof amount !== 'number' || isNaN(amount) || !methode || !methodeId) {
            console.log("Validation failed:", { groupId, amount, methode, methodeId });
            return NextResponse.json(
                { error: 'Missing or invalid required parameters' },
                { status: 400 }
            );
        }

        // Validate amount is positive
        if (amount <= 0) {
             return NextResponse.json(
                { error: 'Withdrawal amount must be positive' },
                { status: 400 }
             );
        }

        // --- Call the Database Function ---
        const { data: rpcResult, error: rpcError } = await supabase.rpc(
            'process_group_withdrawal', // The name of the function you created
            {
                // Parameters must match the function definition EXACTLY
                p_group_id: groupId,
                p_amount: amount, // Pass the parsed numeric amount
                p_methode: methode,
                p_methode_id: String(methodeId) // Ensure type matches function (e.g., cast to string if needed)
            }
        );

        // --- Handle RPC Errors ---
        if (rpcError) {
            console.error('RPC Error calling process_group_withdrawal:', rpcError);
            // Don't expose detailed DB errors to the client
            return NextResponse.json(
                { error: 'Failed to process withdrawal due to a database error.' },
                { status: 500 }
            );
        }

        // --- Handle Function Results ---
        console.log("RPC Result:", rpcResult); // Log the result for debugging

        switch (rpcResult) {
            case 'SUCCESS':
                return NextResponse.json(
                    { message: 'Withdrawal created successfully and balance updated.' },
                    { status: 201 } // 201 Created
                );
            case 'INSUFFICIENT_FUNDS':
                return NextResponse.json(
                    { error: 'Insufficient balance to complete the withdrawal.' },
                    { status: 400 } // 400 Bad Request (or 422 Unprocessable Entity) is appropriate
                );
            case 'ERROR_GROUP_NOT_FOUND':
                 return NextResponse.json(
                    { error: 'Group not found.' },
                    { status: 404 } // 404 Not Found
                 );
             case 'ERROR_INVALID_AMOUNT':
                 return NextResponse.json(
                    { error: 'Invalid withdrawal amount.' },
                    { status: 400 }
                 );
            case 'ERROR_PROCESSING':
            default:
                // Catch 'ERROR_PROCESSING' or any unexpected return values
                console.error('Withdrawal processing failed within the database function.');
                return NextResponse.json(
                    { error: 'An internal error occurred while processing the withdrawal.' },
                    { status: 500 }
                );
        }

    } catch (error) {
        console.error('Unhandled error creating withdraw:', error);
        // Catch JSON parsing errors or other unexpected issues
        if (error instanceof SyntaxError) {
            return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
        }
        return NextResponse.json(
            { error: 'An unexpected error occurred.' },
            { status: 500 }
        );
    }
}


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
      const withdrawals = await getWithdrawsByGroupId(groupId);
      
      return NextResponse.json(
        { withdrawals },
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

/**
 * UPDATE - PUT endpoint to update withdrawal status
 * @param {Request} request
 * @returns {Promise<NextResponse>}
*/
export async function PUT(request) {
    try {
      // Parse request body
      const body = await request.json();
      
      // Extract parameters
      const { withdrawId, status } = body;
      
      // Validate required parameters
      if (!withdrawId || !status) {
        return NextResponse.json(
          { error: 'Missing required parameters' },
          { status: 400 }
        );
      }
      
      // Validate status value
      const validStatuses = ['pending', 'approved', 'rejected'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status value. Must be one of: pending, approved, rejected' },
          { status: 400 }
        );
      }
      
      // Update withdrawal status
      const result = await updateWithdrawStatus(withdrawId, status);
      
      if (!result) {
        return NextResponse.json(
          { error: 'Failed to update withdrawal status' },
          { status: 500 }
        );
      }
      
      return NextResponse.json(
        { message: 'Withdrawal status updated successfully' },
        { status: 200 }
      );
    } catch (error) {
      console.error('Error updating withdrawal status:', error);
      return NextResponse.json(
        { error: 'Failed to update withdrawal status' },
        { status: 500 }
      );
    }
}



async function getWithdrawsByGroupId(groupId) {
    const { data, error } = await supabase
      .from("withdraws")
      .select("*")
      .eq("group_id", groupId)
    
    if (error) {
        console.log(error);
        return [];
    }
    console.log("groupId", groupId)
    console.log("withdrwad records", data)
    
    return data;
}

async function updateWithdrawStatus(withdrawId, status) {
    const { data, error } = await supabase
      .from("withdraws")
      .update({ status: status })
      .eq("id", withdrawId);
    
    if (error) {
        console.log(error);
        return null;
    }
    
    return true;
}