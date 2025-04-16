// src/app/api/parse-vcf/route.js
import { NextResponse } from 'next/server';
import vcardParser from 'vcard-parser';
import { supabase } from '@/lib/supabase';

// Keep the robust decoder as it might still be needed if some fields are QP but not folded
function decodeQuotedPrintableVeryRobust(input) {
    if (!input) return '';
    const originalInputForLog = input;
    try {
        let cleaned = input.replace(/=\r?\n/g, ''); // REMOVE SOFT BREAKS FIRST
        cleaned = cleaned.trim();
        if (cleaned.endsWith('=')) {
            cleaned = cleaned.slice(0, -1);
        }
        if (!cleaned) return '';
        const bytes = [];
        for (let i = 0; i < cleaned.length; i++) {
            const char = cleaned[i];
            if (char === '=') {
                if (i + 2 < cleaned.length) {
                    const hex = cleaned.substring(i + 1, i + 3);
                    const hexRegex = /^[0-9A-F]{2}$/i;
                    if (hexRegex.test(hex)) {
                        bytes.push(parseInt(hex, 16));
                        i += 2;
                        continue;
                    }
                }
                console.warn(`Invalid QP sequence found starting with '=' at index ${i} in cleaned string: "${cleaned}"`);
                bytes.push(char.charCodeAt(0));
            } else {
                bytes.push(char.charCodeAt(0));
            }
        }
        const decodedResult = new TextDecoder('utf-8').decode(new Uint8Array(bytes));
        return decodedResult;
    } catch (e) {
        console.error(`Failed to decode quoted printable string. Original: "${originalInputForLog}"`, e);
        return input;
    }
}

/**
 * Filters a phone number to keep only numeric digits
 * Removes characters like +, -, (, ), spaces, etc.
 * If the resulting number is 11 digits and starts with 0, adds a "2" at the beginning
 */
function filterPhoneNumber(phone) {
    if (!phone) return 'N/A';
    
    // Replace any non-digit character with an empty string
    let filteredPhone = phone.replace(/[^\d]/g, '');
    
    // Check if the phone number is 11 digits and starts with 0
    if (filteredPhone.length === 11 && filteredPhone.startsWith('0')) {
        // Add a "2" at the beginning
        filteredPhone = '2' + filteredPhone;
        console.log(`Modified 11-digit phone starting with 0 by adding "2" prefix`);
    }
    
    return filteredPhone;
}

/**
 * Handles POST requests to parse an uploaded vCard (.vcf contact) file
 * and returns a simplified list of names and phone numbers.
 */
export async function POST(request) {
    console.log('Received request to /api/parse-vcf (for name/phone extraction)');

    const contentType = request.headers.get('content-type');
    if (!contentType || !contentType.includes('multipart/form-data')) { 
        return NextResponse.json(
            { success: false, error: 'Content-Type must be multipart/form-data' },
            { status: 400 }
        );
    }

    try {
        const formData = await request.formData();
        const file = formData.get('vcfFile');
        
        // Get the group_id parameter from the form data
        const groupId = formData.get('group_id');
        if (!groupId) {
            return NextResponse.json(
                { success: false, error: 'No group_id provided' },
                { status: 400 }
            );
        }

        if (!file || typeof file.text !== 'function') {
            return NextResponse.json(
                { success: false, error: 'No valid vcf file provided' },
                { status: 400 }
            );
        }

        console.log(`Received file: ${file.name} (${file.size} bytes)`);
        console.log(`Group ID: ${groupId}`);
        
        const vcardText = await file.text();
        if (!vcardText || vcardText.trim().length === 0) {
            return NextResponse.json(
                { success: false, error: 'The vcf file is empty' },
                { status: 400 }
            );
        }

        // Split the text into individual vCards first
        console.log("Splitting the file into individual vCards...");
        const vcardRegex = /BEGIN:VCARD[\s\S]*?END:VCARD/g;
        const individualVCards = vcardText.match(vcardRegex) || [];
        
        console.log(`Found ${individualVCards.length} individual vCards in the file`);
        
        // Process each vCard separately to prevent misalignment
        const contactList = [];
        const supabaseInsertData = [];
        
        for (let i = 0; i < individualVCards.length; i++) {
            const singleVCard = individualVCards[i];
            
            // Pre-process to remove soft line breaks
            const unfoldedVCard = singleVCard.replace(/=\r?\n/g, '');
            
            // Parse the single vCard
            const parsedData = vcardParser.parse(unfoldedVCard);
            
            console.log(`--- Processing vCard ${i+1} ---`);
            
            // Process name
            let name = 'N/A';
            if (parsedData.fn && parsedData.fn.length > 0) {
                const fnEntry = parsedData.fn[0];
                if (fnEntry?.value) {
                    const rawValue = fnEntry.value;
                    console.log(`RAW FN value: "${rawValue}"`);
                    
                    const isQP = fnEntry.meta?.encoding?.[0]?.toUpperCase() === 'QUOTED-PRINTABLE';
                    console.log(`Is Quoted-Printable: ${isQP}`);
                    
                    if (isQP) {
                        name = decodeQuotedPrintableVeryRobust(rawValue);
                        console.log(`DECODED FN value: "${name}"`);
                    } else {
                        name = rawValue;
                        console.log(`Using FN value directly (not QP): "${name}"`);
                    }
                }
            }
            
            // Process phone (take the first phone number only)
            let phone = 'N/A';
            if (parsedData.tel && parsedData.tel.length > 0) {
                const rawPhone = parsedData.tel[0].value || 'N/A';
                phone = filterPhoneNumber(rawPhone);
                console.log(`RAW phone: "${rawPhone}" -> Filtered: "${phone}"`);
            }
            
            // Skip entries with N/A phone numbers
            if (phone === 'N/A') {
                console.log(`Skipping contact with N/A phone number`);
                continue;
            }
            
            // Create contact object with group_id
            const contact = { name, phone, group_id: groupId };
            contactList.push(contact);
            
            // Prepare data for Supabase insert
            supabaseInsertData.push({
                phone: phone,
                name: name,
                group_id: groupId
            });
            
            console.log(`-------------------------`);
        }

        console.log(`Prepared ${supabaseInsertData.length} contacts for insertion`);
        
        // Insert all contacts into Supabase with upsert
        if (supabaseInsertData.length > 0) {
            console.log('Inserting contacts into Supabase with upsert...');
            
            const { data, error } = await supabase
                .from('Users')
                .upsert(supabaseInsertData, {
                    onConflict: 'phone,group_id', // Match your unique constraint
                    ignoreDuplicates: true // Skip duplicate rows instead of updating them
                });
                
            if (error) {
                console.error('Error inserting contacts into Supabase:', error);
                return NextResponse.json(
                    { 
                        success: false, 
                        error: 'Failed to insert contacts into database: ' + error.message,
                        contacts: contactList // Still return the parsed contacts
                    },
                    { status: 500 }
                );
            }
            
            console.log('Successfully inserted non-duplicate contacts into Supabase');
        } else {
            console.log('No valid contacts to insert into Supabase');
        }

        return NextResponse.json(
            { 
                success: true, 
                message: `Successfully processed ${contactList.length} contacts`,
                data: contactList
            },
            { status: 200 }
        );

    } catch (error) {
        console.error('Error processing vCard file:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to process vCard file: ' + error.message },
            { status: 500 }
        );
    }
}

// GET handler...
export async function GET() {
    return NextResponse.json(
        { message: 'Please use POST method with a vCard file and group_id' },
        { status: 405 }
    );
}