import {supabase} from '../../../lib/supabase'


export async function isFieldsDuo(fieldsIds){

    

    if(fieldsIds.length == 2){
        const { data, error } = await supabase
        .from('Fields')
        .select('*')
        .in('id', fieldsIds)



        if(error){
            console.log(error)
            return false
        }

        if(data[0].working_from == data[1].working_from
        && data[0].working_to == data[1].working_to
        && data[0].min_unit == data[1].min_unit
        && data[0].min_charge == data[1].min_charge
        && data[0].max_charge == data[1].max_charge
        && data[0].min_to_cancel == data[1].min_to_cancel
        && data[0].min_to_edit == data[1].min_to_edit
        && data[0].need_deposit == data[1].need_deposit){
            return true
        }

        return false
    }
    
    return false

}