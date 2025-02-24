import { error } from 'console';
import {supabase} from '../../../lib/supabase'


class Field {
    constructor() {
        // Basic information
        this.info = {
            id: null,
            name: null,
            description: null,
            groupId: null,
            type: null
        };
        
        // Availability settings
        this.availability = {
            available_to: [],
            working_hours: {
                from: null,
                to: null
            },
            slots : []
        };
        
        // Charging rules
        this.charging = {
            min_charge: null,
            max_charge: null,
            min_unit: null
        };
        
        // Booking rules
        this.bookingRules = {
            min_to_cancel: null,
            min_to_edit: null
        };

    }

    async loadSots(id){
        const {data, error} = await supabase.from("Slots").select("from, to, id").eq("field_id", id)

        if(error){
            return error
        }

        this.availability.slots = data
    }

    async load(id){
        const {data, error} = await supabase.from("Fields").select('*').eq("id", id)

        if(error){
            return error
        }
        this.info = {
            id: data[0].id,
            name: data[0].name,
            description: data[0].description,
            groupId: data[0].groupId,
            type: data[0].type
        }
        this.availability = {
            available_to: data[0].available_to,
            working_hours: {
                from: data[0].working_hours_from,
                to: data[0].working_hours_to
            },
            slots: [] 
        }
        this.charging = {
            min_charge: data[0].min_charge,
            max_charge: data[0].max_charge,
            min_unit: data[0].min_unit
        }
        this.bookingRules = {
            min_to_cancel: data[0].min_to_cancel,
            min_to_edit: data[0].min_to_edit
        }
        await this.loadSots(id)
    }

    async check_slot(slot_id){

    }

    async add_slot(slot){

    }
}