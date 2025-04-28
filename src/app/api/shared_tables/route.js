// File: app/api/shared-tables/route.js
import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';
import { isFieldsDuo } from './helper';

/**
 * CREATE - POST endpoint to create a new shared table
 * @param {Request} request
 * @returns {Promise<NextResponse>}
 */
export async function POST(request) {
  try {
    // Parse request body
    const body = await request.json();
    
    // Extract parameters
    const { fieldsIds, group_id, from, to, isprivate } = body;
    
    // Validate required parameters
    if (!fieldsIds || !Array.isArray(fieldsIds) || !group_id || !from || !to) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const tableId = generateTabelId(group_id, from, to);

    let isDuo = false;
    if(fieldsIds.length == 2){
     isDuo = await isFieldsDuo(fieldsIds);
    }

    const result = await addTabel(group_id, tableId, from, to, fieldsIds, isprivate, isDuo);
    const {data, error} = await supabase.from("Group").select("primary_color").eq("id", group_id).single()
    
    return NextResponse.json(
      { message: 'Shared table created successfully', table_id: tableId, primary_color: data.primary_color },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating shared table:', error);
    return NextResponse.json(
      { error: 'Failed to create shared table' },
      { status: 500 }
    );
  }
}

async function addTabel(groupId, tableId, from, to, fieldsIds, isprivate, isDuo) {
    const {data, error} = await supabase.from("SharedTables").insert([{
      group_id: groupId, 
      hashed_id: tableId, 
      fields: fieldsIds, 
      from: from, 
      to: to, 
      private: isprivate, 
      duo: isDuo
    }]);

    if(error){
        console.log(error);
        return null;
    }

    return true;
}

/**
 * UPDATE - PUT endpoint to edit a shared table
 * @param {Request} request
 * @returns {Promise<NextResponse>}
 */
export async function PUT(request) {
  try {
    // Parse request body
    const body = await request.json();
    
    // Extract parameters
    const { table_id, fieldsIds, group_id, from, to, isprivate } = body;
    
    // Validate required parameters
    if (!table_id || !fieldsIds || !Array.isArray(fieldsIds) || !group_id || !from || !to) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Update the shared table
    const { data, error } = await supabase
      .from("SharedTables")
      .update({ 
        fields: fieldsIds, 
        from, 
        to, 
        private: isprivate 
      })
      .eq("hashed_id", table_id)
      .eq("group_id", group_id);

    if (error) {
      console.error('Error updating shared table:', error);
      return NextResponse.json(
        { error: 'Failed to update shared table' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Shared table updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating shared table:', error);
    return NextResponse.json(
      { error: 'Failed to update shared table' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - DELETE endpoint to remove a shared table
 * @param {Request} request
 * @returns {Promise<NextResponse>}
 */
export async function DELETE(request) {
  try {
    // Get URL and search parameters
    const { searchParams } = new URL(request.url);
    
    // Extract parameters
    const table_id = searchParams.get('table_id');
    const group_id = searchParams.get('group_id');
    
    // Validate required parameters
    if (!table_id || !group_id) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Delete the shared table
    const { error } = await supabase
      .from("SharedTables")
      .delete()
      .eq("hashed_id", table_id)
      .eq("group_id", group_id);

    if (error) {
      console.error('Error deleting shared table:', error);
      return NextResponse.json(
        { error: 'Failed to delete shared table' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Shared table deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting shared table:', error);
    return NextResponse.json(
      { error: 'Failed to delete shared table' },
      { status: 500 }
    );
  }
}

function generateTabelId(group_id, from, to) {
    const timestamp = Date.now(); // Current timestamp
    const uniqueString = `${group_id.toString()}-${from}-${to}-${timestamp}`;
    
    // Generate a hash for uniqueness
    return btoa(uniqueString).replace(/[^a-zA-Z0-9]/g, '');
}

/**
 * GET - GET endpoint to retrieve shared tables with fields data
 * If table_id is provided, returns that specific table
 * If group_id is provided, returns all tables for that group
 * Now includes fields data in the response
 * @param {Request} request
 * @returns {Promise<NextResponse>}
 */
export async function GET(request) {
  try {
    // Get URL and search parameters
    const { searchParams } = new URL(request.url);
    
    // Extract parameters
    const table_id = searchParams.get('table_id');
    const group_id = searchParams.get('group_id');
    
    // Check if either table_id or group_id is provided
    if (!table_id && !group_id) {
      return NextResponse.json(
        { error: 'Missing required parameters (table_id or group_id)' },
        { status: 400 }
      );
    }

    // If group_id is provided, validate it's a number
    if (group_id && isNaN(Number(group_id))) {
      return NextResponse.json(
        { error: 'Invalid group_id parameter' },
        { status: 400 }
      );
    }

    // Start query for SharedTables
    let query = supabase.from("SharedTables").select("*").order('created_at', { ascending: false });

    // If table_id is provided, get specific table
    if (table_id) {
      query = query.eq("hashed_id", table_id).single();
    } 
    // If group_id is provided, get all tables for that group
    else if (group_id) {
      query = query.eq("group_id", group_id).order('created_at', { ascending: false });
    }

    // Execute table query
    const { data: tableData, error: tableError } = await query;
    
    if (tableError) {
      console.error('Error fetching shared table:', tableError);
      return NextResponse.json(
        { error: 'Failed to fetch shared table' },
        { status: 500 }
      );
    }
    
    if (!tableData) {
      return NextResponse.json(
        { error: 'Shared table not found' },
        { status: 404 }
      );
    }

    // Process the results
    const tables = Array.isArray(tableData) ? tableData : [tableData];
    const fetchedGroupId = tables[0]?.group_id;
    
    // Start parallel requests for group data and fields data
    const promises = [];
    
    // Group data promise
    const groupPromise = supabase
      .from("Group")
      .select("primary_color, secondary_color, address, phone, logo")
      .eq("id", fetchedGroupId)
      .single();
      
    promises.push(groupPromise);
    
    // Get all unique field IDs from all tables
    const allFieldIds = tables.reduce((acc, table) => {
      if (table.fields && Array.isArray(table.fields)) {
        return [...acc, ...table.fields];
      }
      return acc;
    }, []);
    
    // Remove duplicates
    const uniqueFieldIds = [...new Set(allFieldIds)];
    
    // Only fetch fields if there are any
    let fieldsPromise = null;
    if (uniqueFieldIds.length > 0) {
      fieldsPromise = supabase
        .from("Fields")
        .select("id, name, working_from, working_to, min_unit, need_deposit, hour_deposit_amount, depoist_wait_duration, deposit_rule, deposit_start_count, manual_deposit, manual_deposit_message, book_type")
        .in('id', uniqueFieldIds)
        .order('id', { ascending: true });
        
      promises.push(fieldsPromise);
    }
    
    // Wait for all promises to resolve
    const [groupResult, fieldsResult] = await Promise.all(promises);
    
    // Check for errors
    if (groupResult.error) {
      console.error('Error fetching group data:', groupResult.error);
    }
    
    if (fieldsResult && fieldsResult.error) {
      console.error('Error fetching fields data:', fieldsResult.error);
    }
    
    // Map the fields data to a more frontend-friendly format
    const fieldsData = fieldsResult?.data?.map(field => ({
      id: field.id,
      name: field.name,
      workingFrom: field.working_from,
      workingTo: field.working_to,
      min_unit: field.min_unit,
      need_deposit: field.need_deposit,
      hour_deposit_amount: field.hour_deposit_amount,
      depoist_wait_duration: field.depoist_wait_duration,
      deposit_rule: field.deposit_rule,
      deposit_start_count: field.deposit_start_count,
      manual_deposit: field.manual_deposit,
      manual_deposit_message: field.manual_deposit_message,
      book_type: field.book_type
    })) || [];

    // Prepare the response
    return NextResponse.json({
      tables: Array.isArray(tableData) ? tableData : tableData,
      group: groupResult.data || null,
      fields: fieldsData
    }, { status: 200 });
  } catch (error) {
    console.error('Error retrieving shared table:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve shared table' },
      { status: 500 }
    );
  }
}