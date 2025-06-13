import { supabase } from '@/lib/supabase'

export async function fetchSlotNeedDepositData(playerPhone, fieldId, groupId) {
  const [userRes, fieldRes] = await Promise.all([
    supabase
      .from("Users")
      .select("need_deposit, cancel_count, is_blocked")
      .eq("phone", playerPhone)
      .eq("group_id", groupId)
      .maybeSingle(),

    supabase
      .from("Fields")
      .select("need_deposit, deposit_rule, deposit_start_count")
      .eq("id", fieldId)
      .maybeSingle(),
  ])

  if (userRes.error) {
    throw new Error("Error fetching user data: " + userRes.error.message)
  }

  if (fieldRes.error) {
    throw new Error("Error fetching field data: " + fieldRes.error.message)
  }

  return {
    playerNeedDeposit: userRes.data?.need_deposit,
    playerCancellationCount: userRes.data?.cancel_count || 0,
    isFieldNeedDeposit: fieldRes.data?.need_deposit ?? false,
    fieldDepositType: fieldRes.data?.deposit_rule || "all",
    allowedCancellationCount: fieldRes.data?.deposit_start_count || 0,
    isPlayerBlocked: userRes.data.is_blocked
  }
}

export function isSlotNeedDeposit(data) {
  const {
    playerNeedDeposit,
    playerCancellationCount,
    isFieldNeedDeposit,
    fieldDepositType,
    allowedCancellationCount,
    isPlayerBlocked
  } = data

  if (isFieldNeedDeposit) {
    if (playerNeedDeposit === true) {
      return true
    } else if (playerNeedDeposit === false) {
      return false
    } else if (playerNeedDeposit === null) {
      if (fieldDepositType === "all") {
        return true
      } else {
        return playerCancellationCount > allowedCancellationCount
      }
    }
  }

  return false
}
