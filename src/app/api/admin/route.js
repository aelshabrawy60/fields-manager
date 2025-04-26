// app/api/create-user/route.ts
import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { supabaseAdmin } from '../../../utils/supabase/service';
import { supabase } from '@/lib/supabase'


// Generate a secure random password
function generateSecurePassword(length = 12) {
  return randomBytes(Math.ceil(length * 3 / 4))
    .toString('base64')
    .replace(/[+/=]/g, '')
    .slice(0, length);
}

export async function POST(request) {
  try {
    // Extract data from request body
    const { name, groupId } = await request.json();
    
    if (!name || !groupId) {
      return NextResponse.json(
        { error: 'Name and groupId are required' },
        { status: 400 }
      );
    }

    // Generate a unique username and password
    const username = `user_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 7)}`;
    const password = generateSecurePassword();
    
    // Create a dummy email that won't be used for login
    const dummyEmail = `${username}@sync.com`;
    

    const subscriptionStatus = await fetchSubscriptionStatus(groupId)
    console.log("subscriptionStatus",subscriptionStatus)
    // Create the user in Supabase with dummy email
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: dummyEmail,
      password,
      email_confirm: true, // Skip email verification
      user_metadata: { 
        name,
        username,
        created_at: new Date().toISOString(),
        is_email_real: false, // Flag to indicate this is not a real email
        role: "admin",
        group_id: groupId,
        password_admin: password,
        subscription_end_date: subscriptionStatus.subscription_end_date,
        free_trial: subscriptionStatus.free_trial
      }
    });
    
    if (error) {
      console.error('Error creating user:', error);
      return NextResponse.json(
        { error: 'Failed to create user', message: error.message },
        { status: 500 }
      );
    }
    
    // Return the user data and password
    return NextResponse.json({
      success: true,
      user: {
        id: data.user.id,
        username,
        name,
        dummy_email: dummyEmail,
        metadata: data.user.user_metadata
      },
      password,
      message: 'User created successfully'
    });
    
  } catch (error) {
    console.error('Server error creating user:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

async function fetchSubscriptionStatus(groupId) {
  const {data, error} = await supabase.from("profiles").select("subscription_end_date, free_trial").eq("group_id", groupId).eq("role", "owner")

  if(error){
    return error
  }
  return data[0]
} 

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get('groupId');

    if (!groupId) {
      return NextResponse.json(
        { error: 'groupId query parameter is required' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('group_id', groupId)
      .eq('role', 'admin');

    if (error) {
      console.error('Error fetching admins:', error);
      return NextResponse.json(
        { error: 'Failed to fetch admin users', message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ admins: data });
  } catch (error) {
    console.error('Server error fetching admins:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}


export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  try {
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) {
      return NextResponse.json({ error: 'Failed to delete user', message: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}