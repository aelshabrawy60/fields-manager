import {supabase} from '../../../lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {        
        
        let groups = await getGroups()


        if(groups){
            return NextResponse.json(groups)
        }
        return NextResponse.json({messages: "error happend"}, {status: 400})
}


async function getGroups(getGroups) {
    const {data, error} = await supabase.from("Group").select("*")

    if(error){
        return null
    }
    if(data.length > 0){
        return data
    }
    return []
}