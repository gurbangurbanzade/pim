// app/api/locales/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  const locales = ['tr', 'en', 'az']; // real API-dən gəlir adətən
  return NextResponse.json({ locales });
}
