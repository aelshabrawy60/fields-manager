import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

import {
  isTimeSlotAvailable,
  convertInputsToSupabaseDate,
  isWithinOperatingHours,
  isDateWithinBookingWindow,
  isReservationTimeAllowed,
  checkIfSlotInThePast,
} from './helpers/checkHelpers';

import {
  isFieldParent,
  isFieldSubField,
  fetchParentFieldSlots,
  fetchSubFieldSlots,
} from './helpers/ParentField'; // <- make sure this path is correct

const timeOperation = async (name, operation) => {
  const start = performance.now();
  try {
    const result = await operation();
    const end = performance.now();
    console.log(`${name} took ${(end - start).toFixed(2)}ms`);
    return result;
  } catch (error) {
    const end = performance.now();
    console.log(`${name} failed after ${(end - start).toFixed(2)}ms`);
    throw error;
  }
};

export async function POST(request) {
  const totalStart = performance.now();

  let body;
  try {
    body = await request.json();
  } catch (error) {
    return NextResponse.json({
      error: "Invalid request body",
      details: "Request body must be valid JSON"
    }, { status: 400 });
  }

  const requiredParams = ['day', 'currentDate', 'from', 'to', 'tableId'];
  const missingParams = requiredParams.filter(param => !body[param]);

  if (missingParams.length > 0) {
    return NextResponse.json({
      error: "Missing required parameters",
      details: `Missing: ${missingParams.join(', ')}`
    }, { status: 400 });
  }

  const { day, currentDate, from, to, tableId, ignores, isAdmin } = body;

  const { fromTimestamp, toTimestamp } = convertInputsToSupabaseDate(day, from, to);

  if (!isAdmin && checkIfSlotInThePast(currentDate, fromTimestamp)) {
    return NextResponse.json({ message: "لا يمكنك حجز معاد من الماضي" }, { status: 400 });
  }

  // Fetch field metadata first
  const fieldRes = await supabase.from('Fields').select('*').eq('id', tableId).single();

  if (fieldRes.error || !fieldRes.data) {
    return NextResponse.json({
      error: "Field not found",
      details: fieldRes.error?.message
    }, { status: 404 });
  }

  const fieldData = fieldRes.data;

  let slotsData = { data: [] };
  let staticSlotsData = { data: [] };

  // Determine whether field is a parent
  const parentCheck = await isFieldParent(tableId);
  if (parentCheck.isParent) {
    const result = await fetchParentFieldSlots(tableId, parentCheck.children);
    slotsData.data = result.slots;
    staticSlotsData.data = result.staticSlots;
  }
  else if (isFieldSubField(fieldData)) {
    const result = await fetchSubFieldSlots(fieldData);
    slotsData.data = result.slots;
    staticSlotsData.data = result.staticSlots;
  } else {
    // Default to current logic (field is standalone)
    const [slotsRes, staticRes] = await Promise.all([
      supabase.from("Slots").select("from, to, id").eq("field_id", tableId),
      supabase.from("StaticSlots").select("from, to, day, canceld_days, start_date").eq("field_id", tableId)
    ]);

    if (slotsRes.error || staticRes.error) {
      return NextResponse.json({
        error: "Database error",
        details: slotsRes.error || staticRes.error
      }, { status: 500 });
    }

    slotsData.data = slotsRes.data;
    staticSlotsData.data = staticRes.data;
  }

  const res = isReservationTimeAllowed(
    fromTimestamp,
    toTimestamp,
    fieldData.min_charge,
    fieldData.max_charge,
    fieldData.min_unit
  );

  if (!res.value) {
    return NextResponse.json({ message: res.message }, { status: 400 });
  }

  const isWithinHours = isWithinOperatingHours(from, to, fieldData.working_from, fieldData.working_to);
  if (!isWithinHours && from !== to && fieldData.working_from !== fieldData.working_to) {
    return NextResponse.json({ message: "ليست ضمن ساعات العمل" }, { status: 400 });
  }

  if (!isAdmin) {
    const isWithinWindow = await isDateWithinBookingWindow(day, currentDate, fieldData.available_to);
    if (!isWithinWindow) {
      return NextResponse.json({ message: "لا يمكنك حجز في هذا اليوم بعد" }, { status: 400 });
    }
  }

  if (ignores) {
    const index = slotsData.data.findIndex(item => item.id == ignores);
    if (index > -1) {
      slotsData.data.splice(index, 1);
    }
  }

  const is_range_available = await timeOperation(
    'Availability Check',
    () => isTimeSlotAvailable(
      slotsData.data,
      staticSlotsData.data,
      { from: fromTimestamp, to: toTimestamp },
      day
    )
  );

  const totalEnd = performance.now();
  console.log(`Total execution time: ${(totalEnd - totalStart).toFixed(2)}ms`);

  const depositPrice = calculateDepositPrice(fieldData, from, to);
  const totalPrice = calculateTotalPrice(fieldData.pricing, from, to);

  return NextResponse.json({
    message: is_range_available,
    pricing: fieldData.pricing,
    depositPrice,
    totalPrice
  });
}




// Utilities
function calculateDepositPrice(fieldData, from, to) {
  const duration = timeDifference(from, to);
  return duration * fieldData.hour_deposit_amount;
}

function calculateTotalPrice(pricing, from, to) {
  const duration = timeDifference(from, to);
  const hourPrice = extractHourPrice(from, pricing);
  return duration * hourPrice;
}

function timeDifference(from, to) {
  const [fromHours, fromMinutes] = from.split(":").map(Number);
  const [toHours, toMinutes] = to.split(":").map(Number);
  let difference = (toHours + toMinutes / 60) - (fromHours + fromMinutes / 60);
  if (difference < 0) difference += 24;
  return difference;
}

function extractHourPrice(from, pricing) {
  if (!pricing) return 0;
  const [hours, minutes] = from.split(":").map(Number);
  const inputHour = hours + minutes / 60;

  for (const range of pricing) {
    let fromHour = range.from;
    let toHour = range.to;
    if (toHour < fromHour) {
      if (inputHour >= fromHour || inputHour <= toHour) return range.price;
    } else {
      if (inputHour >= fromHour && inputHour < toHour) return range.price;
    }
  }
  return pricing[0].price;
}
