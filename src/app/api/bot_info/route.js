import { NextResponse } from "next/server";
import { supabase } from '@/lib/supabase'

export async function POST(request){
    let body;

    try {
        body = await request.json()
    } catch (error) {
        return NextResponse.json({ 
            error: "Invalid request body",
            details: "Request body must be valid JSON"
        }, { status: 400 })
    }

    // Validate required parameters
    const requiredParams = ['groupId', 'fields']
    const missingParams = requiredParams.filter(param => !body[param])
    
    if (missingParams.length > 0) {
        return NextResponse.json({ 
            error: "Missing required parameters",
            details: `Missing: ${missingParams.join(', ')}`
        }, { status: 400 })
    }

    const { groupId, fields } = body

    try {
        // Get main field name (group name)
        const groupData = await getFieldName(groupId)
        if (!groupData || groupData.length === 0) {
            return NextResponse.json({ 
                error: "Group not found",
                details: "No group found with the provided ID"
            }, { status: 404 })
        }
        const mainFieldName = groupData[0].name;

        // Get fields data
        const fieldsData = await getFields(groupId)
        
        // Helper function to convert time from 24-hour to Arabic 12-hour format
        const convertTimeToArabicFormat = (timeString) => {
            if (!timeString) return null;
            
            const [hourStr] = timeString.split(':');
            const hour = parseInt(hourStr);
            
            if (hour === 0) {
                return `12 ص`;
            } else if (hour < 12) {
                return `${hour} ص`;
            } else if (hour === 12) {
                return `12 م`;
            } else {
                return `${hour - 12} م`;
            }
        };
        
        // Filter fields by ID and transform them
        const filteredFields = fieldsData
            .filter(field => fields.includes(field.id))
            .map(field => {
                const {
                    id, createdat, group_id, type, childs, // These will be removed
                    available_to, working_from, working_to, 
                    min_charge, max_charge, min_unit, 
                    min_to_cancel, min_to_edit, description, name, hour_price
                } = field;
                
                // Return transformed field with renamed attributes
                return {
                    maxDurationFromNowFieldCanBeBookedInDays: available_to,
                    workingHourStart: convertTimeToArabicFormat(working_from),
                    workingHourEnd: convertTimeToArabicFormat(working_to),
                    minAmountOfTimeUserCanBookInMinutes: min_charge,
                    maxAmountOfTimeUserCanBookInMinutes: max_charge,
                    minTimeUnitUserCanBookInMinutes: min_unit,
                    minimumTimeUserHaveToCancelTheBookingInHours: min_to_cancel,
                    minimumTimeUserHaveToEditTheBookingInHours: min_to_edit,
                    hour_price: hour_price,
                    fieldDescription: description,
                    fieldName: name
                };
            });

        return NextResponse.json({ 
            mainFieldName: mainFieldName,
            fields: filteredFields
        }, { status: 200 })
    } catch (error) {
        console.error(error)
        return NextResponse.json({ 
            error: "Server error",
            details: "An unexpected error occurred"
        }, { status: 500 })
    }
}

async function getFieldName(groupId) {
    const { data, error } = await supabase.from("Group").select("name").eq("id", groupId)

    if (error) {
        console.log(error)
        throw error
    }

    return data
}

async function getFields(groupId) {
    const { data, error } = await supabase.from("Fields").select("*").eq("group_id", groupId)

    if (error) {
        console.log(error)
        throw error
    }

    return data
}