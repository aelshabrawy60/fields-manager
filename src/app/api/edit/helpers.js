
import {supabase} from '../../../lib/supabase'

export async function isDepositLessorEqualToOldDeposit(oldSlotId, newDeposit) {
    const {data, error} = await supabase.from("Slots").select("deposite_price").eq("id", oldSlotId).single()

    if(error){
        return null
    }

    console.log("new deposit", newDeposit, "oldDeposit", data.deposite_price)
    if(newDeposit == null){
        newDeposit = 0
    }

    return data.deposite_price >= newDeposit
}