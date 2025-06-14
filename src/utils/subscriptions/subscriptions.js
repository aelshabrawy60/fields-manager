import { supabaseAdmin } from  '../supabase/service';

function getEndDate(baseDate, days) {
  const future = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);

  const year = future.getUTCFullYear();
  const month = String(future.getUTCMonth() + 1).padStart(2, '0');
  const date = String(future.getUTCDate()).padStart(2, '0');

  return `${year}-${month}-${date}T00:00:00+00`;
}

export async function enableSubscription(paymentId) {
  const fetchResult = await fetchEnableData(paymentId);
  if (!fetchResult.success) {
    return { success: false, error: fetchResult.error };
  }

  const { subscription_type, duration, group_id } = fetchResult.data;

  // Fetch current subscription end date
  const { data: profileData, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("subscription_end_date")
    .eq("group_id", group_id)
    .eq("role", "owner")
    .single();

  if (profileError || !profileData) {
    console.error("Failed to fetch current profile data:", profileError?.message);
    return { success: false, error: profileError?.message || 'Profile not found' };
  }

  const now = new Date();
  const currentEndDate = new Date(profileData.subscription_end_date);
  const baseDate = currentEndDate > now ? currentEndDate : now;

  // Calculate new subscription end date from the base date
  const newSubscriptionEndDate = getEndDate(baseDate, duration);

  // Update the profile
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update({
      subscription_end_date: newSubscriptionEndDate,
      subscription_type,
      free_trial: false
    })
    .eq("group_id", group_id);

  if (error) {
    console.error('Failed to enable subscription:', error.message);
    return { success: false, error: error.message };
  }

  return { success: true, data };
}

async function fetchEnableData(paymentId) {
  const { data, error } = await supabaseAdmin
    .from("subscriptions_deposits")
    .select("subscription_type, duration, group_id")
    .eq("vf_cash_transaction_id", paymentId)
    .single();

  if (error || !data) {
    console.error('Failed to fetch subscription data:', error?.message || 'Not found');
    return { success: false, error: error?.message || 'Subscription data not found' };
  }

  return {
    success: true,
    data: {
      subscription_type: data.subscription_type,
      duration: data.duration,
      group_id: data.group_id
    }
  };
}

