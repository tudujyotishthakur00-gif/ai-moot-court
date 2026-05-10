import { NextResponse } from 'next/server';
import { MOOTS } from '@/data/moots'; // Change 'moots' to 'MOOTS'

export async function GET() {
  // Make sure you use the uppercase name here too
  return NextResponse.json(MOOTS); 
}