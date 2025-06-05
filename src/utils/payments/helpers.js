import { supabaseAdmin } from "../supabase/service";


export async function createDeposit(groupId, tripId, bookId, amount, url, paymentId, type, valid_duration = null) {

    const status = amount > 0 ? "pending": "confirmed"

    const {data, error} = await supabaseAdmin.from("deposits").insert([{
        group_id: groupId,
        field_id: tripId,
        slot_id: bookId,
        amount: amount,
        status: status,
        url: url,
        payment_id: paymentId,
        type: type,
        valid_duration: valid_duration
    }])

    if(error){
        return null
    }

    return true

}

export async function confirmDeposit(bookId) {
    const [depositResult, bookingResult] = await Promise.all([
        supabaseAdmin
            .from("deposits")
            .update({ status: "confirmed" })
            .eq("slot_id", bookId),
        supabaseAdmin
            .from("Slots")
            .update({ status: "confirmed" })
            .eq("id", bookId),
    ]);

    const [depositData, depositError] = [depositResult.data, depositResult.error];
    const [bookingData, bookingError] = [bookingResult.data, bookingResult.error];

    if (depositError || bookingError) {
        return null;
    }

    return { depositData, bookingData };
}
