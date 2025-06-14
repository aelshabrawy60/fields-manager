import { supabaseAdmin } from "@/utils/supabase/service";
import { enableSubscription } from "@/utils/subscriptions/subscriptions";
export default async function checkSubscriptionValid(expirationDate, isFreeTrail, groupId) {
    const currentDate = new Date();
    expirationDate = new Date(expirationDate);
  
    if (currentDate > expirationDate) {
      const sub = await checkIfUserHasPaiedButNotEnabled(groupId)
      if(sub){
        return { isvalid: true, warning: null };
      }
      return { isvalid: false, warning: null };
    }
  
    return { isvalid: true, warning: null };
}
  

export async function checkIfUserHasPaiedButNotEnabled(groupId){
  const { data, error } = await supabaseAdmin
    .from("subscriptions_deposits")
    .select("*")
    .eq("status", "pending")
    .eq("group_id", groupId)
    .order("created_at", { ascending: false }) // newest first
    .limit(1)
    .maybeSingle(); // get a single object instead of an array

  if(!data){
    return false
  }

  const transaction_id = data.transaction_id
  const vf_cash_transaction_id = data.vf_cash_transaction_id
  const result = await callPaymentApi(transaction_id)

  if(result){
    const { data, error } = await supabaseAdmin
      .from("subscriptions_deposits")
      .update({status: "confirmed"})
      .eq("transaction_id", transaction_id)

    const enable = await enableSubscription(vf_cash_transaction_id)

    return true
  }

  return false
}


async function callPaymentApi(transactionId) {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/vfcash_payment_info`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: transactionId })
      });
      
      // Check content type before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('Non-JSON response:', await response.text());
        return false;
      }
      
      const data = await response.json();

      if (data.status == 200){
        return true
      }
      return false;
    } catch (error) {
      console.error('Error calling payment API:', error);
      return false; // Handle the error more gracefully
    }
}