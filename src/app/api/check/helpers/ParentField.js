import { supabase } from '@/lib/supabase'


export async function isFieldParent(fieldId) {
    const { data, error } = await supabase
        .from("Fields")
        .select("id") // Only select the IDs of subfields
        .eq("parent_id", fieldId);

    if (error) {
        console.error(error);
        return { isParent: false, children: [] };
    }

    const isParent = data.length > 0;
    const children = data.map(field => field.id);

    return { isParent, children };
}



export function isFieldSubField(fieldData){
    if(fieldData.parent_id == null){
        return false
    }

    return true
}


export async function fetchParentFieldSlots(fieldId, childs) {
    // Include the parent field ID
    const fieldIds = [...childs, fieldId];

    const [slotsRes, staticSlotsRes] = await Promise.all([
        supabase
            .from("Slots")
            .select("from, to, id, name, phone, status, deposit, field_id, deposite_price, total_price, deposits(url) ")
            .in("field_id", fieldIds),

        supabase
            .from("StaticSlots")
            .select("from, to, day, name, canceld_days, id, start_date, phone, field_id")
            .in("field_id", fieldIds)
    ]);

    if (slotsRes.error || staticSlotsRes.error) {
        throw new Error(slotsRes.error?.message || staticSlotsRes.error?.message);
    }

    const slots = slotsRes.data.map(slot => ({
        ...slot,
        ...(slot.field_id === fieldId ? { is_parent: true } : {})
    }));

    const staticSlots = staticSlotsRes.data.map(slot => ({
        ...slot,
        ...(slot.field_id === fieldId ? { is_parent: true } : {})
    }));

    return {
        slots,
        staticSlots
    };
}


export async function fetchSubFieldSlots(fieldData) {
    const fieldIds = [fieldData.id, fieldData.parent_id];

    const [slotsRes, staticSlotsRes] = await Promise.all([
        supabase
            .from("Slots")
            .select("from, to, id, name, phone, status, deposit, field_id, deposite_price, total_price, deposits(url)")
            .in("field_id", fieldIds),

        supabase
            .from("StaticSlots")
            .select("from, to, day, name, canceld_days, id, start_date, phone, field_id")
            .in("field_id", fieldIds)
    ]);

    if (slotsRes.error || staticSlotsRes.error) {
        throw new Error(slotsRes.error?.message || staticSlotsRes.error?.message);
    }

    const slots = slotsRes.data.map(slot => ({
        ...slot,
        ...(slot.field_id === fieldData.parent_id ? { is_parent: true } : {})
    }));

    const staticSlots = staticSlotsRes.data.map(slot => ({
        ...slot,
        ...(slot.field_id === fieldData.parent_id ? { is_parent: true } : {})
    }));

    return {
        slots,
        staticSlots
    };
}

